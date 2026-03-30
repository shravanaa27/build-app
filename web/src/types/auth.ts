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

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginSignupRequest) => Promise<{ userId: string }>;
  signup: (data: LoginSignupRequest) => Promise<{ userId: string }>;
  verifyOtp: (data: VerifyOtpRequest) => Promise<void>;
  resendOtp: (data: ResendOtpRequest) => Promise<void>;
  logout: () => void;
}