import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import { authService } from '@/services/authService';
import { 
  User, 
  AuthContextType, 
  LoginSignupRequest, 
  VerifyOtpRequest, 
  ResendOtpRequest 
} from '@/types/auth';
import { 
  setAuthToken, 
  getAuthToken, 
  removeAuthToken, 
  setUser, 
  getUser, 
  removeUser 
} from '@/utils/cookies';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user && !!token;

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const savedToken = getAuthToken();
      const savedUser = getUser();

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUserState(savedUser);
        
        // Verify token is still valid by fetching profile
        try {
          const profile = await authService.getProfile();
          setUserState(profile);
          setUser(profile);
        } catch (error) {
          // Token is invalid, clear auth data
          clearAuthData();
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      clearAuthData();
    } finally {
      setIsLoading(false);
    }
  };

  const clearAuthData = () => {
    setToken(null);
    setUserState(null);
    removeAuthToken();
    removeUser();
  };

  const login = async (data: LoginSignupRequest): Promise<{ userId: string }> => {
    try {
      setIsLoading(true);
      const result = await authService.login(data);
      toast.success('OTP sent successfully!');
      return result;
    } catch (error: any) {
      const message = error.message || 'Login failed';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (data: LoginSignupRequest): Promise<{ userId: string }> => {
    try {
      setIsLoading(true);
      const result = await authService.signup(data);
      toast.success('OTP sent successfully!');
      return result;
    } catch (error: any) {
      const message = error.message || 'Signup failed';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (data: VerifyOtpRequest): Promise<void> => {
    try {
      setIsLoading(true);
      const { token: authToken, user: userData } = await authService.verifyOtp(data);
      
      // Save auth data
      setToken(authToken);
      setUserState(userData);
      setAuthToken(authToken);
      setUser(userData);
      
      toast.success('Login successful!');
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error: any) {
      const message = error.message || 'OTP verification failed';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async (data: ResendOtpRequest): Promise<void> => {
    try {
      setIsLoading(true);
      await authService.resendOtp(data);
      toast.success('OTP sent successfully!');
    } catch (error: any) {
      const message = error.message || 'Failed to resend OTP';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuthData();
      setIsLoading(false);
      toast.success('Logged out successfully');
      router.push('/auth/login');
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    signup,
    verifyOtp,
    resendOtp,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};