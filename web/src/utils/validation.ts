// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation (international format)
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  return phoneRegex.test(phone);
};

// OTP validation
export const isValidOtp = (otp: string): boolean => {
  const otpRegex = /^\d{6}$/;
  return otpRegex.test(otp);
};

// Format phone number for display
export const formatPhoneNumber = (phone: string): string => {
  if (!phone) return '';
  
  // Remove any non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // If it doesn't start with +, add it
  if (!cleaned.startsWith('+')) {
    return `+${cleaned}`;
  }
  
  return cleaned;
};

// Format email for display (lowercase)
export const formatEmail = (email: string): string => {
  return email.toLowerCase().trim();
};

// Validate login/signup form
export interface ValidationResult {
  isValid: boolean;
  errors: {
    email?: string;
    phone?: string;
    general?: string;
  };
}

export const validateLoginSignup = (email?: string, phone?: string): ValidationResult => {
  const errors: ValidationResult['errors'] = {};
  
  if (!email && !phone) {
    errors.general = 'Either email or phone number is required';
    return { isValid: false, errors };
  }
  
  if (email && !isValidEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }
  
  if (phone && !isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number (e.g., +1234567890)';
  }
  
  const isValid = Object.keys(errors).length === 0;
  return { isValid, errors };
};

// Validate OTP form
export const validateOtp = (otp: string): ValidationResult => {
  const errors: ValidationResult['errors'] = {};
  
  if (!otp) {
    errors.general = 'OTP is required';
  } else if (!isValidOtp(otp)) {
    errors.general = 'Please enter a valid 6-digit OTP';
  }
  
  const isValid = Object.keys(errors).length === 0;
  return { isValid, errors };
};