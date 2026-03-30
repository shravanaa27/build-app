import 'package:flutter/foundation.dart';
import 'package:fluttertoast/fluttertoast.dart';
import '../models/user.dart';
import '../services/api_service.dart';
import '../services/storage_service.dart';

class AuthProvider with ChangeNotifier {
  final ApiService _apiService;
  final StorageService _storageService = StorageService();

  User? _user;
  String? _token;
  bool _isLoading = false;
  bool _isInitialized = false;

  AuthProvider(this._apiService) {
    _initializeAuth();
  }

  // Getters
  User? get user => _user;
  String? get token => _token;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _user != null && _token != null;
  bool get isInitialized => _isInitialized;

  Future<void> _initializeAuth() async {
    _setLoading(true);
    
    try {
      final token = await _storageService.getAuthToken();
      final user = await _storageService.getUser();
      
      if (token != null && user != null) {
        _token = token;
        _user = user;
        
        // Verify token is still valid
        await _verifyToken();
      }
    } catch (e) {
      debugPrint('Auth initialization error: $e');
      await _clearAuthData();
    } finally {
      _isInitialized = true;
      _setLoading(false);
    }
  }

  Future<void> _verifyToken() async {
    try {
      final response = await _apiService.getProfile();
      if (response.success && response.data != null) {
        _user = User.fromJson(response.data!);
        await _storageService.saveUser(_user!);
      } else {
        await _clearAuthData();
      }
    } catch (e) {
      debugPrint('Token verification failed: $e');
      await _clearAuthData();
    }
  }

  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _showToast(String message, {bool isError = false}) {
    Fluttertoast.showToast(
      msg: message,
      toastLength: Toast.LENGTH_LONG,
      gravity: ToastGravity.BOTTOM,
      backgroundColor: isError ? const Color(0xFFEF4444) : const Color(0xFF10B981),
      textColor: const Color(0xFFFFFFFF),
      fontSize: 14.0,
    );
  }

  Future<String?> signup({
    String? email,
    String? phone,
  }) async {
    _setLoading(true);
    
    try {
      final response = await _apiService.signup(email: email, phone: phone);
      
      if (response.success) {
        _showToast('OTP sent successfully!');
        return response.data?.userId;
      } else {
        _showToast(response.message, isError: true);
        return null;
      }
    } catch (e) {
      debugPrint('Signup error: $e');
      _showToast('Signup failed. Please try again.', isError: true);
      return null;
    } finally {
      _setLoading(false);
    }
  }

  Future<String?> login({
    String? email,
    String? phone,
  }) async {
    _setLoading(true);
    
    try {
      final response = await _apiService.login(email: email, phone: phone);
      
      if (response.success) {
        _showToast('OTP sent successfully!');
        return response.data?.userId;
      } else {
        _showToast(response.message, isError: true);
        return null;
      }
    } catch (e) {
      debugPrint('Login error: $e');
      _showToast('Login failed. Please try again.', isError: true);
      return null;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> verifyOtp({
    required String userId,
    required String otpCode,
  }) async {
    _setLoading(true);
    
    try {
      final response = await _apiService.verifyOtp(
        userId: userId,
        otpCode: otpCode,
      );
      
      if (response.success && response.data != null) {
        final authData = response.data!;
        
        if (authData.token != null && authData.user != null) {
          _token = authData.token!;
          _user = User.fromJson(authData.user!);
          
          // Save to storage
          await _storageService.saveAuthToken(_token!);
          await _storageService.saveUser(_user!);
          
          _showToast('Login successful!');
          notifyListeners();
          return true;
        }
      }
      
      _showToast(response.message, isError: true);
      return false;
    } catch (e) {
      debugPrint('OTP verification error: $e');
      _showToast('OTP verification failed. Please try again.', isError: true);
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> resendOtp({required String userId}) async {
    _setLoading(true);
    
    try {
      final response = await _apiService.resendOtp(userId: userId);
      
      if (response.success) {
        _showToast('OTP sent successfully!');
        return true;
      } else {
        _showToast(response.message, isError: true);
        return false;
      }
    } catch (e) {
      debugPrint('Resend OTP error: $e');
      _showToast('Failed to resend OTP. Please try again.', isError: true);
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<void> logout() async {
    _setLoading(true);
    
    try {
      // Call logout API (ignore errors as we'll clear local data anyway)
      await _apiService.logout();
    } catch (e) {
      debugPrint('Logout API error: $e');
    }
    
    await _clearAuthData();
    _showToast('Logged out successfully');
    _setLoading(false);
  }

  Future<void> _clearAuthData() async {
    _user = null;
    _token = null;
    await _storageService.clearAuthData();
    notifyListeners();
  }

  Future<void> refreshProfile() async {
    if (!isAuthenticated) return;
    
    try {
      final response = await _apiService.getProfile();
      if (response.success && response.data != null) {
        _user = User.fromJson(response.data!);
        await _storageService.saveUser(_user!);
        notifyListeners();
      }
    } catch (e) {
      debugPrint('Profile refresh error: $e');
    }
  }
}