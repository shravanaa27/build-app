import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { logger } from '../utils/logger';
import { ApiResponse } from '../utils/apiResponse';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  signup = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, phone } = req.body;
      
      const result = await this.authService.initiateSignup({ email, phone });
      
      ApiResponse.success(res, {
        message: 'OTP sent successfully',
        data: { userId: result.userId }
      });
    } catch (error) {
      logger.error('Signup error:', error);
      ApiResponse.error(res, error);
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, phone } = req.body;
      
      const result = await this.authService.initiateLogin({ email, phone });
      
      ApiResponse.success(res, {
        message: 'OTP sent successfully',
        data: { userId: result.userId }
      });
    } catch (error) {
      logger.error('Login error:', error);
      ApiResponse.error(res, error);
    }
  };

  verifyOtp = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, otpCode } = req.body;
      
      const result = await this.authService.verifyOtp(userId, otpCode);
      
      ApiResponse.success(res, {
        message: 'OTP verified successfully',
        data: {
          token: result.token,
          user: result.user
        }
      });
    } catch (error) {
      logger.error('OTP verification error:', error);
      ApiResponse.error(res, error);
    }
  };

  resendOtp = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.body;
      
      await this.authService.resendOtp(userId);
      
      ApiResponse.success(res, {
        message: 'OTP resent successfully'
      });
    } catch (error) {
      logger.error('Resend OTP error:', error);
      ApiResponse.error(res, error);
    }
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (token) {
        await this.authService.logout(token);
      }
      
      ApiResponse.success(res, {
        message: 'Logged out successfully'
      });
    } catch (error) {
      logger.error('Logout error:', error);
      ApiResponse.error(res, error);
    }
  };

  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        ApiResponse.unauthorized(res, 'No token provided');
        return;
      }

      const user = await this.authService.getProfile(token);
      
      ApiResponse.success(res, {
        message: 'Profile retrieved successfully',
        data: { user }
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      ApiResponse.error(res, error);
    }
  };
}