import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:pinput/pinput.dart';
import 'dart:async';
import '../providers/auth_provider.dart';
import '../widgets/auth_layout.dart';
import '../widgets/loading_button.dart';
import '../utils/constants.dart';
import '../utils/app_theme.dart';

class OtpVerificationScreen extends StatefulWidget {
  final String userId;
  final String contactInfo;

  const OtpVerificationScreen({
    super.key,
    required this.userId,
    required this.contactInfo,
  });

  @override
  State<OtpVerificationScreen> createState() => _OtpVerificationScreenState();
}

class _OtpVerificationScreenState extends State<OtpVerificationScreen> {
  final _pinController = TextEditingController();
  final _focusNode = FocusNode();
  
  bool _isLoading = false;
  bool _isResending = false;
  int _countdown = AppConstants.otpResendCooldown;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _startCountdown();
    
    // Auto-focus the PIN input
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _focusNode.requestFocus();
    });
  }

  @override
  void dispose() {
    _pinController.dispose();
    _focusNode.dispose();
    _timer?.cancel();
    super.dispose();
  }

  void _startCountdown() {
    _countdown = AppConstants.otpResendCooldown;
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_countdown > 0) {
        setState(() => _countdown--);
      } else {
        timer.cancel();
      }
    });
  }

  Future<void> _handleVerifyOtp() async {
    if (_pinController.text.length != AppConstants.otpLength) {
      return;
    }

    setState(() => _isLoading = true);

    final authProvider = context.read<AuthProvider>();
    final success = await authProvider.verifyOtp(
      userId: widget.userId,
      otpCode: _pinController.text,
    );

    setState(() => _isLoading = false);

    if (success && mounted) {
      context.go(AppConstants.homeRoute);
    } else {
      // Clear the PIN input on failure
      _pinController.clear();
      _focusNode.requestFocus();
    }
  }

  Future<void> _handleResendOtp() async {
    if (_countdown > 0 || _isResending) return;

    setState(() => _isResending = true);

    final authProvider = context.read<AuthProvider>();
    final success = await authProvider.resendOtp(userId: widget.userId);

    setState(() => _isResending = false);

    if (success) {
      _startCountdown();
    }
  }

  @override
  Widget build(BuildContext context) {
    final defaultPinTheme = PinTheme(
      width: 56,
      height: 56,
      textStyle: Theme.of(context).textTheme.headlineMedium?.copyWith(
        fontWeight: FontWeight.w600,
      ),
      decoration: BoxDecoration(
        border: Border.all(color: AppTheme.gray300),
        borderRadius: BorderRadius.circular(8),
        color: Colors.white,
      ),
    );

    final focusedPinTheme = defaultPinTheme.copyWith(
      decoration: defaultPinTheme.decoration?.copyWith(
        border: Border.all(color: AppTheme.primaryColor, width: 2),
      ),
    );

    final submittedPinTheme = defaultPinTheme.copyWith(
      decoration: defaultPinTheme.decoration?.copyWith(
        color: AppTheme.gray50,
        border: Border.all(color: AppTheme.primaryColor),
      ),
    );

    final errorPinTheme = defaultPinTheme.copyWith(
      decoration: defaultPinTheme.decoration?.copyWith(
        border: Border.all(color: AppTheme.errorColor, width: 2),
      ),
    );

    return AuthLayout(
      title: 'Verify your account',
      subtitle: 'Enter the 6-digit code sent to ${widget.contactInfo}',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 24),
          
          Pinput(
            controller: _pinController,
            focusNode: _focusNode,
            length: AppConstants.otpLength,
            defaultPinTheme: defaultPinTheme,
            focusedPinTheme: focusedPinTheme,
            submittedPinTheme: submittedPinTheme,
            errorPinTheme: errorPinTheme,
            pinputAutovalidateMode: PinputAutovalidateMode.onSubmit,
            showCursor: true,
            onCompleted: (_) => _handleVerifyOtp(),
            onChanged: (value) {
              // Clear any previous error state
              setState(() {});
            },
          ),
          
          const SizedBox(height: 16),
          
          Text(
            'Enter the 6-digit code we sent to you',
            style: Theme.of(context).textTheme.bodySmall,
            textAlign: TextAlign.center,
          ),
          
          const SizedBox(height: 32),
          
          LoadingButton(
            onPressed: _pinController.text.length == AppConstants.otpLength
                ? _handleVerifyOtp
                : null,
            isLoading: _isLoading,
            child: const Text('Verify Code'),
          ),
          
          const SizedBox(height: 24),
          
          // Resend OTP
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                'Didn\'t receive the code? ',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              if (_countdown > 0) ...[
                Text(
                  'Resend in ${_countdown}s',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AppTheme.textDisabledColor,
                  ),
                ),
              ] else ...[
                TextButton(
                  onPressed: _isResending ? null : _handleResendOtp,
                  child: _isResending
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Resend code'),
                ),
              ],
            ],
          ),
          
          const SizedBox(height: 16),
          
          // Back to login
          TextButton(
            onPressed: () => context.go(AppConstants.loginRoute),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.arrow_back, size: 16),
                const SizedBox(width: 8),
                const Text('Back to login'),
              ],
            ),
          ),
        ],
      ),
    );
  }
}