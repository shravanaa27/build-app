class AppConstants {
  static const String appName = 'Auth App';
  static const String appVersion = '1.0.0';
  
  // API Configuration
  static const String baseUrl = 'http://localhost:3001/api';
  static const Duration requestTimeout = Duration(seconds: 30);
  
  // Storage Keys
  static const String authTokenKey = 'auth_token';
  static const String userDataKey = 'user_data';
  
  // OTP Configuration
  static const int otpLength = 6;
  static const int otpResendCooldown = 60; // seconds
  
  // Validation
  static const String emailPattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$';
  static const String phonePattern = r'^\+[1-9]\d{1,14}$';
  
  // Routes
  static const String loginRoute = '/login';
  static const String signupRoute = '/signup';
  static const String otpVerificationRoute = '/otp-verification';
  static const String homeRoute = '/home';
  
  // Error Messages
  static const String networkError = 'Network error. Please check your connection.';
  static const String serverError = 'Server error. Please try again later.';
  static const String unknownError = 'An unexpected error occurred.';
}