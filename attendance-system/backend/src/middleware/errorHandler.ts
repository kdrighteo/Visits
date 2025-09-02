import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { logger } from '../utils/logger';

interface ErrorResponse {
  status: string;
  message: string;
  errors?: any[];
  stack?: string;
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let error = { ...err };
  error.message = err.message;

  // Log the error
  logger.error(`[${new Date().toISOString()}] ${err.message}`);
  logger.error(err.stack);

  // Handle known error types
  // Prisma errors
  if (err instanceof PrismaClientKnownRequestError) {
    // Handle unique constraint violation
    if (err.code === 'P2002') {
      const target = (err.meta as any)?.target?.join(', ');
      error = new Error(`A record with this ${target} already exists`);
      error.statusCode = 400;
    }
    // Handle record not found
    else if (err.code === 'P2025') {
      error = new Error('The requested record was not found');
      error.statusCode = 404;
    }
  }
  // Handle validation errors
  else if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val: any) => val.message);
    error = new Error(messages.join('. '));
    error.statusCode = 400;
  }
  // Handle JWT errors
  else if (err.name === 'JsonWebTokenError') {
    error = new Error('Invalid token');
    error.statusCode = 401;
  } else if (err.name === 'TokenExpiredError') {
    error = new Error('Token expired');
    error.statusCode = 401;
  }

  // Set defaults if not set
  error.statusCode = error.statusCode || 500;
  error.status = error.status || 'error';

  // Prepare error response
  const errorResponse: ErrorResponse = {
    status: error.status,
    message: error.message || 'Something went wrong',
  };

  // Include validation errors if present
  if (error.errors) {
    errorResponse.errors = error.errors;
  }

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  // Send error response
  res.status(error.statusCode).json(errorResponse);
};
