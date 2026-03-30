// Shared TypeScript types for authentication across all platforms

export interface User {
  id: string;
  email?: string;
  phone?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token?: string;
    user?: User;
    userId?: string;
  };
}

export interface LoginSignupRequest {
  email?: string;
  phone?: string;
}

export interface VerifyOtpRequest {
  userId: string;
  otpCode: string;
}

export interface ResendOtpRequest {
  userId: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP: '/auth/signup',
    LOGIN: '/auth/login',
    VERIFY_OTP: '/auth/verify-otp',
    RESEND_OTP: '/auth/resend-otp',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/me',
  },
  HEALTH: '/health',
} as const;

// Validation patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+[1-9]\d{1,14}$/,
  OTP: /^\d{6}$/,
} as const;

// Constants
export const AUTH_CONSTANTS = {
  OTP_LENGTH: 6,
  OTP_EXPIRY_MINUTES: 5,
  MAX_OTP_ATTEMPTS: 5,
  RESEND_COOLDOWN_SECONDS: 60,
  TOKEN_STORAGE_KEY: 'auth_token',
  USER_STORAGE_KEY: 'user_data',
} as const;