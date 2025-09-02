import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { RequestValidationError } from '../errors/request-validation-error';

/**
 * Async handler to wrap route handlers and catch errors
 * @param fn The async route handler function
 * @returns A new route handler with error handling
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Validate request against validation rules
 * @param validations Array of validation chains
 * @returns Middleware function that validates the request
 */
export const validateRequest = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // If there are validation errors, throw a RequestValidationError
    throw new RequestValidationError(errors.array());
  };
};

/**
 * Check if the current user has one of the required roles
 * @param roles Array of allowed roles
 * @returns Middleware function that checks user roles
 */
export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.currentUser) {
      return res.status(401).json({
        status: 'error',
        message: 'Not authenticated',
      });
    }

    if (!roles.includes(req.currentUser.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this resource',
      });
    }

    next();
  };
};

/**
 * Middleware to check if user is authenticated
 */
export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.currentUser) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication required',
    });
  }

  next();
};
