import { Request, Response, NextFunction } from 'express';
import { AuthService, JWTPayload } from '../services/authService';
import { AppError } from './errorHandler';
import { logger } from '../utils/logger';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

/**
 * JWT Authentication Middleware
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    let token: string | undefined;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check for token in cookies
    if (!token && req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next(new AppError('You are not logged in! Please log in to get access.', 401));
    }

    // Verify token
    const decoded = AuthService.verifyToken(token);
    req.user = decoded;

    logger.debug(`User authenticated: ${decoded.email} (${decoded.role})`);
    next();
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'JsonWebTokenError') {
        return next(new AppError('Invalid token. Please log in again!', 401));
      } else if (error.name === 'TokenExpiredError') {
        return next(new AppError('Your token has expired! Please log in again.', 401));
      }
    }
    return next(new AppError('Authentication failed', 401));
  }
};

/**
 * Role-based authorization middleware
 */
export const authorize = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('You are not authenticated', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    next();
  };
};

/**
 * Vendor ownership validation middleware
 */
export const validateVendorOwnership = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.user) {
    return next(new AppError('You are not authenticated', 401));
  }

  // Admins can access everything
  if (req.user.role === 'ADMIN') {
    return next();
  }

  // For vendor users, check ownership
  if (req.user.role === 'VENDOR_USER') {
    const candidate =
      req.params.vendorId ||
      req.params.id ||
      req.body.vendorId ||
      (typeof req.query.vendorId === 'string' ? req.query.vendorId : undefined);

    if (!candidate) {
      return next(new AppError('Vendor ID is required', 400));
    }

    if (req.user.vendorId !== candidate) {
      return next(new AppError('You can only access your own vendor data', 403));
    }
  }

  next();
};
