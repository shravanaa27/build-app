import { Response } from 'express';
import { AppError } from './appError';

interface ApiResponseData {
  message: string;
  data?: any;
}

export class ApiResponse {
  static success(res: Response, { message, data }: ApiResponseData, statusCode: number = 200): void {
    res.status(statusCode).json({
      success: true,
      message,
      ...(data && { data })
    });
  }

  static error(res: Response, error: any, statusCode?: number): void {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
      return;
    }

    res.status(statusCode || 500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }

  static unauthorized(res: Response, message: string = 'Unauthorized'): void {
    res.status(401).json({
      success: false,
      message
    });
  }

  static forbidden(res: Response, message: string = 'Forbidden'): void {
    res.status(403).json({
      success: false,
      message
    });
  }

  static notFound(res: Response, message: string = 'Resource not found'): void {
    res.status(404).json({
      success: false,
      message
    });
  }

  static badRequest(res: Response, message: string = 'Bad request'): void {
    res.status(400).json({
      success: false,
      message
    });
  }
}