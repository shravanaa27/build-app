import { apiService } from './api';
import {
  AuthResponse,
  LoginSignupRequest,
  VerifyOtpRequest,
  ResendOtpRequest,
  User,
} from '@/types/auth';

export class AuthService {
  async signup(data: LoginSignupRequest): Promise<{ userId: string }> {
    const response = await apiService.post<AuthResponse>('/auth/signup', data);
    
    if (!response.success) {
      throw new Error(response.message);
    }
    
    return { userId: response.data?.userId || '' };
  }

  async login(data: LoginSignupRequest): Promise<{ userId: string }> {
    const response = await apiService.post<AuthResponse>('/auth/login', data);
    
    if (!response.success) {
      throw new Error(response.message);
    }
    
    return { userId: response.data?.userId || '' };
  }

  async verifyOtp(data: VerifyOtpRequest): Promise<{ token: string; user: User }> {
    const response = await apiService.post<AuthResponse>('/auth/verify-otp', data);
    
    if (!response.success) {
      throw new Error(response.message);
    }
    
    if (!response.data?.token || !response.data?.user) {
      throw new Error('Invalid response from server');
    }
    
    return {
      token: response.data.token,
      user: response.data.user,
    };
  }

  async resendOtp(data: ResendOtpRequest): Promise<void> {
    const response = await apiService.post<AuthResponse>('/auth/resend-otp', data);
    
    if (!response.success) {
      throw new Error(response.message);
    }
  }

  async logout(): Promise<void> {
    try {
      await apiService.post<AuthResponse>('/auth/logout');
    } catch (error) {
      // Ignore logout errors, we'll clear local storage anyway
      console.warn('Logout API call failed:', error);
    }
  }

  async getProfile(): Promise<User> {
    const response = await apiService.get<AuthResponse>('/auth/me');
    
    if (!response.success || !response.data?.user) {
      throw new Error(response.message || 'Failed to get profile');
    }
    
    return response.data.user;
  }
}

export const authService = new AuthService();