import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/database';
import { AuthService } from '../services/authService';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middleware/auth';
import { config } from '../config/config';

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Please provide a valid email'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please provide a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'VENDOR_USER']),
  vendorId: z.string().optional(),
});

const vendorApplicationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please provide a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  company: z.object({
    name: z.string().min(2, 'Company name must be at least 2 characters'),
    legalName: z.string().optional(),
    industry: z.string().optional(),
    country: z.string().optional(),
    city: z.string().optional(),
    companySize: z.string().optional(),
  }),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

const logoutSchema = z.object({
  refreshToken: z.string().optional(),
});

export class AuthController {
  /**
   * User login
   */
  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password, rememberMe } = loginSchema.parse(req.body);

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          vendor: {
            select: {
              id: true,
              name: true,
              status: true,
            },
          },
        },
      });

      if (!user || !(await AuthService.verifyPassword(password, user.passwordHash))) {
        return next(new AppError('Incorrect email or password', 401));
      }

      // Check if user account is active
      if (user.status !== 'ACTIVE') {
        return next(new AppError('Your account is inactive. Please contact support.', 401));
      }

      // Check vendor status for vendor users
      if (user.role === 'VENDOR_USER' && user.vendor) {
        if (user.vendor.status === 'REJECTED') {
          return next(new AppError('Your vendor account has been rejected', 401));
        }
        if (user.vendor.status === 'PENDING') {
          return next(new AppError('Your vendor account is still pending approval', 401));
        }
        if (user.vendor.status === 'SUSPENDED') {
          return next(new AppError('Your vendor account has been suspended', 401));
        }
      }

      // Generate JWT token
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        vendorId: user.vendorId || undefined,
      };

      const token = AuthService.generateToken(tokenPayload);
      const refreshToken = AuthService.generateRefreshToken(tokenPayload);
      const hashedRefreshToken = AuthService.hashToken(refreshToken);
      const refreshExpiry = new Date(Date.now() + config.jwtRefreshExpiresInMs);

      await prisma.refreshToken.create({
        data: {
          tokenHash: hashedRefreshToken,
          userId: user.id,
          expiresAt: refreshExpiry,
        },
      });

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      // Set cookie if remember me is true
      if (rememberMe) {
        res.cookie('token', token, {
          expires: new Date(Date.now() + config.jwtExpiresInMs),
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });
      }

      logger.info(`User logged in: ${user.email} (${user.role})`);

      res.status(200).json({
        status: 'success',
        data: {
          token,
          refreshToken,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            vendor: user.vendor ? {
              id: user.vendor.id,
              name: user.vendor.name,
              status: user.vendor.status,
            } : null,
          },
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }

  /**
   * User logout
   */
  static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = logoutSchema.parse(req.body || {});
      const authenticatedReq = req as AuthenticatedRequest;
      const userId = authenticatedReq.user?.userId;

      if (refreshToken && userId) {
        const hashed = AuthService.hashToken(refreshToken);
        await prisma.refreshToken.updateMany({
          where: {
            userId,
            tokenHash: hashed,
            revokedAt: null,
          },
          data: { revokedAt: new Date() },
        });
      } else if (userId) {
        await prisma.refreshToken.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      res.cookie('token', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
      });

      res.status(200).json({
        status: 'success',
        message: 'Logged out successfully',
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }

  /**
   * Get current user
   */
  static async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authenticatedReq = req as AuthenticatedRequest;
      const user = authenticatedReq.user;
      
      if (!user) {
        return next(new AppError('User not found', 404));
      }

      // Fetch complete user data
      const userData = await prisma.user.findUnique({
        where: { id: user.userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          lastLogin: true,
          createdAt: true,
          vendor: {
            select: {
              id: true,
              name: true,
              status: true,
              industry: true,
              country: true,
              city: true,
            },
          },
        },
      });

      res.status(200).json({
        status: 'success',
        data: {
          user: userData,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh token
   */
  static async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = refreshSchema.parse(req.body);

      const decoded = AuthService.verifyToken(refreshToken);
      const hashed = AuthService.hashToken(refreshToken);

      const existingToken = await prisma.refreshToken.findFirst({
        where: {
          userId: decoded.userId,
          tokenHash: hashed,
          revokedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
      });

      if (!existingToken) {
        return next(new AppError('Refresh token is invalid or expired', 401));
      }

      const newTokenPayload = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        vendorId: decoded.vendorId,
      };

      const [newToken, newRefreshToken] = [
        AuthService.generateToken(newTokenPayload),
        AuthService.generateRefreshToken(newTokenPayload),
      ];

      const newRefreshHash = AuthService.hashToken(newRefreshToken);

      await prisma.$transaction([
        prisma.refreshToken.update({
          where: { id: existingToken.id },
          data: { revokedAt: new Date() },
        }),
        prisma.refreshToken.create({
          data: {
            tokenHash: newRefreshHash,
            userId: decoded.userId,
            expiresAt: new Date(Date.now() + config.jwtRefreshExpiresInMs),
          },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          token: newToken,
          refreshToken: newRefreshToken,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }

  /**
   * Public vendor registration
   */
  static async registerVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payload = vendorApplicationSchema.parse(req.body);

      const existingUser = await prisma.user.findUnique({
        where: { email: payload.email },
      });

      if (existingUser) {
        return next(new AppError('Email already registered', 400));
      }

      const vendor = await prisma.vendor.create({
        data: {
          name: payload.company.name,
          legalName: payload.company.legalName,
          industry: payload.company.industry,
          country: payload.company.country,
          city: payload.company.city,
          companySize: payload.company.companySize,
          status: 'PENDING',
        },
      });

      const passwordHash = await AuthService.hashPassword(payload.password);

      await prisma.user.create({
        data: {
          name: payload.name,
          email: payload.email,
          passwordHash,
          role: 'VENDOR_USER',
          status: 'ACTIVE',
          vendorId: vendor.id,
        },
      });

      res.status(201).json({
        status: 'success',
        message: 'Application submitted. Our team will review and notify you.',
        data: {
          vendorId: vendor.id,
          vendorStatus: vendor.status,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }
}
