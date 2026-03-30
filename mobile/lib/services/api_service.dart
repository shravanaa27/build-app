import 'dart:convert';
import 'dart:io';
import 'package:dio/dio.dart';
import 'package:logger/logger.dart';
import '../models/api_response.dart';
import '../utils/constants.dart';
import 'storage_service.dart';

class ApiService {
  late final Dio _dio;
  final Logger _logger = Logger();
  final StorageService _storageService = StorageService();

  ApiService() {
    _dio = Dio(BaseOptions(
      baseUrl: AppConstants.baseUrl,
      connectTimeout: AppConstants.requestTimeout,
      receiveTimeout: AppConstants.requestTimeout,
      headers: {
        'Content-Type': 'application/json',
      },
    ));

    _setupInterceptors();
  }

  void _setupInterceptors() {
    // Request interceptor
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        // Add auth token if available
        final token = await _storageService.getAuthToken();
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }

        _logger.d('Request: ${options.method} ${options.path}');
        _logger.d('Headers: ${options.headers}');
        if (options.data != null) {
          _logger.d('Data: ${options.data}');
        }

        handler.next(options);
      },
      onResponse: (response, handler) {
        _logger.d('Response: ${response.statusCode} ${response.requestOptions.path}');
        _logger.d('Data: ${response.data}');
        handler.next(response);
      },
      onError: (error, handler) {
        _logger.e('Error: ${error.requestOptions.path}');
        _logger.e('Message: ${error.message}');
        _logger.e('Response: ${error.response?.data}');
        handler.next(error);
      },
    ));
  }

  Future<ApiResponse<T>> _handleRequest<T>(
    Future<Response> request,
    T Function(dynamic)? fromJson,
  ) async {
    try {
      final response = await request;
      
      if (response.statusCode == 200 || response.statusCode == 201) {
        return ApiResponse.fromJson(response.data, fromJson);
      } else {
        return ApiResponse<T>(
          success: false,
          message: response.data['message'] ?? 'Request failed',
        );
      }
    } on DioException catch (e) {
      return _handleDioError<T>(e);
    } catch (e) {
      _logger.e('Unexpected error: $e');
      return ApiResponse<T>(
        success: false,
        message: AppConstants.unknownError,
      );
    }
  }

  ApiResponse<T> _handleDioError<T>(DioException e) {
    String message;
    
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        message = 'Request timeout. Please try again.';
        break;
      case DioExceptionType.badResponse:
        final statusCode = e.response?.statusCode;
        if (statusCode == 401) {
          message = 'Authentication failed. Please login again.';
          _handleUnauthorized();
        } else if (statusCode == 429) {
          message = 'Too many requests. Please try again later.';
        } else if (statusCode != null && statusCode >= 500) {
          message = AppConstants.serverError;
        } else {
          message = e.response?.data['message'] ?? 'Request failed';
        }
        break;
      case DioExceptionType.connectionError:
        message = AppConstants.networkError;
        break;
      case DioExceptionType.cancel:
        message = 'Request was cancelled';
        break;
      default:
        message = AppConstants.unknownError;
    }

    return ApiResponse<T>(
      success: false,
      message: message,
    );
  }

  void _handleUnauthorized() {
    // Clear stored auth data
    _storageService.clearAuthData();
    // The router will handle redirecting to login
  }

  // Auth endpoints
  Future<ApiResponse<AuthData>> signup({
    String? email,
    String? phone,
  }) async {
    return _handleRequest<AuthData>(
      _dio.post('/auth/signup', data: {
        if (email != null) 'email': email,
        if (phone != null) 'phone': phone,
      }),
      (json) => AuthData.fromJson(json),
    );
  }

  Future<ApiResponse<AuthData>> login({
    String? email,
    String? phone,
  }) async {
    return _handleRequest<AuthData>(
      _dio.post('/auth/login', data: {
        if (email != null) 'email': email,
        if (phone != null) 'phone': phone,
      }),
      (json) => AuthData.fromJson(json),
    );
  }

  Future<ApiResponse<AuthData>> verifyOtp({
    required String userId,
    required String otpCode,
  }) async {
    return _handleRequest<AuthData>(
      _dio.post('/auth/verify-otp', data: {
        'userId': userId,
        'otpCode': otpCode,
      }),
      (json) => AuthData.fromJson(json),
    );
  }

  Future<ApiResponse<void>> resendOtp({
    required String userId,
  }) async {
    return _handleRequest<void>(
      _dio.post('/auth/resend-otp', data: {
        'userId': userId,
      }),
      null,
    );
  }

  Future<ApiResponse<Map<String, dynamic>>> getProfile() async {
    return _handleRequest<Map<String, dynamic>>(
      _dio.get('/auth/me'),
      (json) => json['user'] as Map<String, dynamic>,
    );
  }

  Future<ApiResponse<void>> logout() async {
    return _handleRequest<void>(
      _dio.post('/auth/logout'),
      null,
    );
  }
}