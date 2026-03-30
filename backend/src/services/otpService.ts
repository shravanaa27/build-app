import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { AppError } from '../utils/appError';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export class OtpService {
  private readonly OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES || '5');
  private readonly MAX_ATTEMPTS = parseInt(process.env.MAX_OTP_ATTEMPTS || '5');

  async generateOtp(userId: string): Promise<string> {
    // Invalidate any existing OTPs for this user
    await prisma.oTP.updateMany({
      where: {
        userId,
        isUsed: false,
        expiresAt: { gt: new Date() }
      },
      data: { isUsed: true }
    });

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Hash the OTP for security
    const hashedOtp = await bcrypt.hash(otpCode, 10);
    
    // Store OTP in database
    await prisma.oTP.create({
      data: {
        userId,
        otpCode: hashedOtp,
        expiresAt: new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000),
        attemptsCount: 0,
        isUsed: false
      }
    });

    logger.info(`OTP generated for user ${userId}`);
    
    return otpCode; // Return plain text OTP for sending
  }

  async verifyOtp(userId: string, otpCode: string): Promise<boolean> {
    // Find the latest valid OTP for the user
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        userId,
        isUsed: false,
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!otpRecord) {
      throw new AppError('No valid OTP found', 400);
    }

    // Check if max attempts exceeded
    if (otpRecord.attemptsCount >= this.MAX_ATTEMPTS) {
      await prisma.oTP.update({
        where: { id: otpRecord.id },
        data: { isUsed: true }
      });
      throw new AppError('Maximum OTP attempts exceeded', 400);
    }

    // Increment attempt count
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { attemptsCount: otpRecord.attemptsCount + 1 }
    });

    // Verify OTP
    const isValid = await bcrypt.compare(otpCode, otpRecord.otpCode);

    if (isValid) {
      // Mark OTP as used
      await prisma.oTP.update({
        where: { id: otpRecord.id },
        data: { isUsed: true }
      });

      logger.info(`OTP verified successfully for user ${userId}`);
      return true;
    }

    logger.warn(`Invalid OTP attempt for user ${userId}`);
    return false;
  }

  async cleanupExpiredOtps(): Promise<void> {
    const result = await prisma.oTP.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { isUsed: true }
        ]
      }
    });

    logger.info(`Cleaned up ${result.count} expired/used OTPs`);
  }
}