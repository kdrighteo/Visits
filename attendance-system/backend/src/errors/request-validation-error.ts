import { ValidationError } from 'express-validator';

/**
 * Custom error class for request validation errors
 */
export class RequestValidationError extends Error {
  statusCode = 400;
  errors: { message: string; field?: string }[];

  constructor(errors: ValidationError[]) {
    super('Invalid request parameters');
    this.name = 'RequestValidationError';
    
    // Format the errors for the response
    this.errors = errors.map((err) => ({
      message: err.msg,
      field: err.type === 'field' ? err.path : undefined,
    }));

    // Only because we are extending a built-in class
    Object.setPrototypeOf(this, RequestValidationError.prototype);
  }

  /**
   * Format the error for the API response
   */
  serializeErrors() {
    return this.errors.map((error) => ({
      message: error.message,
      field: error.field,
    }));
  }
}
