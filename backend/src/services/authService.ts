import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { V3 } from 'paseto';
import { OtpService } from './otpService';
import { NotificationService } from './notificationService';
import { logger } from '../utils/logger';
import { AppError } from '../utils/appError';

const prisma = new PrismaClient();

interface SignupLoginData {
  email?: string;
  phone?: string;
}

export class AuthService {
  private otpService: OtpService;
  private notificationService: NotificationService;

  constructor() {
    this.otpService = new OtpService();
    this.notificationService = new NotificationService();
  }

  async initiateSignup(data: SignupLoginData) {
    const { email, phone } = data;

    if (!email && !phone) {
      throw new AppError('Either email or phone is required', 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          email ? { email } : {},
          phone ? { phone } : {}
        ].filter(condition => Object.keys(condition).length > 0)
      }
    });

    if (existingUser) {
      throw new AppError('User already exists', 409);
    }

    // Create new user
    const user = await prisma.user.create({
      data: {
        email,
        phone,
        isVerified: false
      }
    });

    // Generate and send OTP
    const otp = await this.otpService.generateOtp(user.id);
    
    if (email) {
      await this.notificationService.sendEmailOtp(email, otp);
    } else if (phone) {
      await this.notificationService.sendSmsOtp(phone, otp);
    }

    logger.info(`Signup initiated for user ${user.id}`);

    return { userId: user.id };
  }

  async initiateLogin(data: SignupLoginData) {
    const { email, phone } = data;

    if (!email && !phone) {
      throw new AppError('Either email or phone is required', 400);
    }

    // Find existing user
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          email ? { email } : {},
          phone ? { phone } : {}
        ].filter(condition => Object.keys(condition).length > 0)
      }
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Generate and send OTP
    const otp = await this.otpService.generateOtp(user.id);
    
    if (user.email) {
      await this.notificationService.sendEmailOtp(user.email, otp);
    } else if (user.phone) {
      await this.notificationService.sendSmsOtp(user.phone, otp);
    }

    logger.info(`Login initiated for user ${user.id}`);

    return { userId: user.id };
  }

  async verifyOtp(userId: string, otpCode: string) {
    const isValid = await this.otpService.verifyOtp(userId, otpCode);

    if (!isValid) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    // Mark user as verified
    const user = await prisma.user.update({
      where: { id: userId },
      data: { isVerified: true },
      select: {
        id: true,
        email: true,
        phone: true,
        isVerified: true,
        createdAt: true
      }
    });

    // Generate authentication token
    const token = await this.generateToken(userId);

    // Store session
    await prisma.session.create({
      data: {
        userId,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    });

    logger.info(`OTP verified successfully for user ${userId}`);

    return { token, user };
  }

  async resendOtp(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Generate new OTP
    const otp = await this.otpService.generateOtp(userId);

    // Send OTP
    if (user.email) {
      await this.notificationService.sendEmailOtp(user.email, otp);
    } else if (user.phone) {
      await this.notificationService.sendSmsOtp(user.phone, otp);
    }

    logger.info(`OTP resent for user ${userId}`);
  }

  async logout(token: string) {
    await prisma.session.delete({
      where: { token }
    });

    logger.info('User logged out successfully');
  }

  async getProfile(token: string) {
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!session || session.expiresAt < new Date()) {
      throw new AppError('Invalid or expired token', 401);
    }

    return {
      id: session.user.id,
      email: session.user.email,
      phone: session.user.phone,
      isVerified: session.user.isVerified,
      createdAt: session.user.createdAt
    };
  }

  private async generateToken(userId: string): Promise<string> {
    const payload = {
      userId,
      iat: Math.floor(Date.now() / 1000)
    };

    const secretKey = process.env.PASETO_SECRET_KEY || 'default-secret-key';
    return await V3.encrypt(payload, secretKey);
  }
}