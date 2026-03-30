import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';
import '../widgets/auth_layout.dart';
import '../widgets/contact_method_toggle.dart';
import '../widgets/loading_button.dart';
import '../utils/validators.dart';
import '../utils/constants.dart';

class SignupScreen extends StatefulWidget {
  const SignupScreen({super.key});

  @override
  State<SignupScreen> createState() => _SignupScreenState();
}

class _SignupScreenState extends State<SignupScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  
  ContactMethod _contactMethod = ContactMethod.email;
  bool _isLoading = false;

  @override
  void dispose() {
    _emailController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _handleSignup() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);

    final authProvider = context.read<AuthProvider>();
    
    String? userId;
    if (_contactMethod == ContactMethod.email) {
      userId = await authProvider.signup(email: _emailController.text.trim());
    } else {
      userId = await authProvider.signup(phone: _phoneController.text.trim());
    }

    setState(() => _isLoading = false);

    if (userId != null && mounted) {
      final contactInfo = _contactMethod == ContactMethod.email 
          ? _emailController.text.trim()
          : _phoneController.text.trim();
          
      context.go('${AppConstants.otpVerificationRoute}?userId=$userId&contactInfo=$contactInfo');
    }
  }

  @override
  Widget build(BuildContext context) {
    return AuthLayout(
      title: 'Create your account',
      subtitle: 'Get started with your free account',
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ContactMethodToggle(
              selectedMethod: _contactMethod,
              onChanged: (method) {
                setState(() => _contactMethod = method);
              },
            ),
            const SizedBox(height: 24),
            
            if (_contactMethod == ContactMethod.email) ...[
              TextFormField(
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                textInputAction: TextInputAction.done,
                decoration: const InputDecoration(
                  labelText: 'Email address',
                  hintText: 'Enter your email',
                  prefixIcon: Icon(Icons.email_outlined),
                ),
                validator: Validators.email,
                onFieldSubmitted: (_) => _handleSignup(),
              ),
            ] else ...[
              TextFormField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                textInputAction: TextInputAction.done,
                decoration: const InputDecoration(
                  labelText: 'Phone number',
                  hintText: '+1234567890',
                  prefixIcon: Icon(Icons.phone_outlined),
                  helperText: 'Include country code (e.g., +1 for US)',
                ),
                validator: Validators.phone,
                onFieldSubmitted: (_) => _handleSignup(),
              ),
            ],
            
            const SizedBox(height: 32),
            
            LoadingButton(
              onPressed: _handleSignup,
              isLoading: _isLoading,
              child: const Text('Create Account'),
            ),
            
            const SizedBox(height: 24),
            
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  'Already have an account? ',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
                TextButton(
                  onPressed: () => context.go(AppConstants.loginRoute),
                  child: const Text('Sign in'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}