import { VALIDATION_PATTERNS } from '../types/auth';

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export class ValidationUtils {
  static validateEmail(email: string): ValidationResult {
    const errors: Record<string, string> = {};
    
    if (!email) {
      errors.email = 'Email is required';
    } else if (!VALIDATION_PATTERNS.EMAIL.test(email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static validatePhone(phone: string): ValidationResult {
    const errors: Record<string, string> = {};
    
    if (!phone) {
      errors.phone = 'Phone number is required';
    } else if (!VALIDATION_PATTERNS.PHONE.test(phone)) {
      errors.phone = 'Please enter a valid phone number (e.g., +1234567890)';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static validateOtp(otp: string): ValidationResult {
    const errors: Record<string, string> = {};
    
    if (!otp) {
      errors.otp = 'OTP is required';
    } else if (!VALIDATION_PATTERNS.OTP.test(otp)) {
      errors.otp = 'Please enter a valid 6-digit OTP';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static validateLoginSignup(email?: string, phone?: string): ValidationResult {
    const errors: Record<string, string> = {};
    
    if (!email && !phone) {
      errors.general = 'Either email or phone number is required';
      return { isValid: false, errors };
    }
    
    if (email) {
      const emailValidation = this.validateEmail(email);
      if (!emailValidation.isValid) {
        Object.assign(errors, emailValidation.errors);
      }
    }
    
    if (phone) {
      const phoneValidation = this.validatePhone(phone);
      if (!phoneValidation.isValid) {
        Object.assign(errors, phoneValidation.errors);
      }
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static formatEmail(email: string): string {
    return email.toLowerCase().trim();
  }

  static formatPhone(phone: string): string {
    const cleaned = phone.replace(/[^\d+]/g, '');
    return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
  }
}