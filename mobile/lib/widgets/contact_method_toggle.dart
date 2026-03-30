import 'package:flutter/material.dart';
import '../utils/app_theme.dart';

enum ContactMethod { email, phone }

class ContactMethodToggle extends StatelessWidget {
  final ContactMethod selectedMethod;
  final ValueChanged<ContactMethod> onChanged;

  const ContactMethodToggle({
    super.key,
    required this.selectedMethod,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'How would you like to sign in?',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 12),
        Container(
          decoration: BoxDecoration(
            color: AppTheme.gray100,
            borderRadius: BorderRadius.circular(8),
          ),
          child: Row(
            children: [
              Expanded(
                child: _buildToggleButton(
                  context,
                  'Email',
                  Icons.email_outlined,
                  ContactMethod.email,
                ),
              ),
              Expanded(
                child: _buildToggleButton(
                  context,
                  'Phone',
                  Icons.phone_outlined,
                  ContactMethod.phone,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildToggleButton(
    BuildContext context,
    String label,
    IconData icon,
    ContactMethod method,
  ) {
    final isSelected = selectedMethod == method;
    
    return GestureDetector(
      onTap: () => onChanged(method),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        margin: const EdgeInsets.all(4),
        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
        decoration: BoxDecoration(
          color: isSelected ? Colors.white : Colors.transparent,
          borderRadius: BorderRadius.circular(6),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 8,
                    offset: const Offset(0, 2),
                  ),
                ]
              : null,
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              size: 18,
              color: isSelected 
                  ? AppTheme.primaryColor 
                  : AppTheme.textSecondaryColor,
            ),
            const SizedBox(width: 8),
            Text(
              label,
              style: Theme.of(context).textTheme.titleSmall?.copyWith(
                color: isSelected 
                    ? AppTheme.primaryColor 
                    : AppTheme.textSecondaryColor,
                fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}