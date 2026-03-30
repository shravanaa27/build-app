import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../screens/login_screen.dart';
import '../screens/signup_screen.dart';
import '../screens/otp_verification_screen.dart';
import '../screens/home_screen.dart';
import '../screens/splash_screen.dart';
import 'constants.dart';

class AppRouter {
  static final GoRouter router = GoRouter(
    initialLocation: '/splash',
    redirect: (context, state) {
      final authProvider = context.read<AuthProvider>();
      final isAuthenticated = authProvider.isAuthenticated;
      final isLoading = authProvider.isLoading;
      
      // Show splash while loading
      if (isLoading && state.location == '/splash') {
        return null;
      }
      
      // Redirect to home if authenticated and trying to access auth pages
      if (isAuthenticated && (state.location.startsWith('/login') || 
          state.location.startsWith('/signup') || 
          state.location.startsWith('/otp-verification'))) {
        return AppConstants.homeRoute;
      }
      
      // Redirect to login if not authenticated and trying to access protected pages
      if (!isAuthenticated && !isLoading && state.location.startsWith('/home')) {
        return AppConstants.loginRoute;
      }
      
      // Redirect from splash to appropriate page
      if (state.location == '/splash' && !isLoading) {
        return isAuthenticated ? AppConstants.homeRoute : AppConstants.loginRoute;
      }
      
      return null;
    },
    routes: [
      GoRoute(
        path: '/splash',
        name: 'splash',
        builder: (context, state) => const SplashScreen(),
      ),
      GoRoute(
        path: AppConstants.loginRoute,
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: AppConstants.signupRoute,
        name: 'signup',
        builder: (context, state) => const SignupScreen(),
      ),
      GoRoute(
        path: AppConstants.otpVerificationRoute,
        name: 'otp-verification',
        builder: (context, state) {
          final userId = state.queryParameters['userId'];
          final contactInfo = state.queryParameters['contactInfo'];
          return OtpVerificationScreen(
            userId: userId ?? '',
            contactInfo: contactInfo ?? '',
          );
        },
      ),
      GoRoute(
        path: AppConstants.homeRoute,
        name: 'home',
        builder: (context, state) => const HomeScreen(),
      ),
    ],
    errorBuilder: (context, state) => Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.error_outline,
              size: 64,
              color: Colors.red,
            ),
            const SizedBox(height: 16),
            Text(
              'Page not found',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 8),
            Text(
              'The page you are looking for does not exist.',
              style: Theme.of(context).textTheme.bodyMedium,
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () => context.go(AppConstants.loginRoute),
              child: const Text('Go to Login'),
            ),
          ],
        ),
      ),
    ),
  );
}