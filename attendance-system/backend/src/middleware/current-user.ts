import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../prisma';
import config from '../config';

/**
 * Interface for the JWT payload
 */
interface JwtPayload {
  userId: string;
  role: string;
  iat: number;
  exp: number;
}

/**
 * Extend the Express Request type to include currentUser
 */
declare global {
  namespace Express {
    interface Request {
      currentUser?: {
        id: string;
        role: string;
        institutionId: string;
      };
    }
  }
}

/**
 * Middleware to extract and verify JWT token from Authorization header
 */
export const currentUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Skip if already authenticated
  if (req.currentUser) {
    return next();
  }

  // Get token from Authorization header
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify token
    const payload = jwt.verify(token, config.jwt.secret) as JwtPayload;
    
    // Find user in database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        role: true,
        institutionId: true,
      },
    });

    if (!user) {
      return next();
    }

    // Attach user to request object
    req.currentUser = {
      id: user.id,
      role: user.role,
      institutionId: user.institutionId,
    };
  } catch (err) {
    // Token verification failed
    console.error('JWT verification failed:', err);
  }

  next();
};
