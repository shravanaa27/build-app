import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { logger } from '../utils/logger';
import { AppError } from '../utils/appError';

export class NotificationService {
  private emailTransporter: nodemailer.Transporter;
  private twilioClient: twilio.Twilio;

  constructor() {
    // Initialize email transporter
    this.emailTransporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    // Initialize Twilio client
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      this.twilioClient = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );
    }
  }

  async sendEmailOtp(email: string, otp: string): Promise<void> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Your OTP Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Your OTP Code</h2>
            <p>Your one-time password (OTP) is:</p>
            <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
              <h1 style="color: #007bff; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
            </div>
            <p>This code will expire in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.</p>
            <p style="color: #666; font-size: 12px;">
              If you didn't request this code, please ignore this email.
            </p>
          </div>
        `
      };

      await this.emailTransporter.sendMail(mailOptions);
      logger.info(`Email OTP sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send email OTP:', error);
      throw new AppError('Failed to send email OTP', 500);
    }
  }

  async sendSmsOtp(phone: string, otp: string): Promise<void> {
    try {
      if (!this.twilioClient) {
        throw new AppError('SMS service not configured', 500);
      }

      const message = `Your OTP code is: ${otp}. This code will expire in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.`;

      await this.twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone
      });

      logger.info(`SMS OTP sent to ${phone}`);
    } catch (error) {
      logger.error('Failed to send SMS OTP:', error);
      throw new AppError('Failed to send SMS OTP', 500);
    }
  }

  async sendWelcomeEmail(email: string, name?: string): Promise<void> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Welcome to Our Platform!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Welcome${name ? ` ${name}` : ''}!</h2>
            <p>Thank you for joining our platform. Your account has been successfully verified.</p>
            <p>You can now enjoy all the features we have to offer.</p>
            <p>If you have any questions, feel free to contact our support team.</p>
            <p>Best regards,<br>The Team</p>
          </div>
        `
      };

      await this.emailTransporter.sendMail(mailOptions);
      logger.info(`Welcome email sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send welcome email:', error);
      // Don't throw error for welcome email as it's not critical
    }
  }
}