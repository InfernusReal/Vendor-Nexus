import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/database';
import { AuthService } from '../services/authService';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  password: z.string().min(6).optional(),
});

const listUsersSchema = z.object({
  search: z.string().optional(),
  role: z.enum(['ADMIN', 'VENDOR_USER']).optional(),
});

export class UserController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, role } = listUsersSchema.parse(req.query);
      const where: any = {};

      if (role) {
        where.role = role;
      }

      if (search) {
        where.OR = [
          { name: { contains: search } },
          { email: { contains: search } },
        ];
      }

      const users = await prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          lastLogin: true,
          vendor: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      res.status(200).json({
        status: 'success',
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const user = await prisma.user.findUnique({
        where: { id: authReq.user?.userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          vendor: {
            select: {
              id: true,
              name: true,
              status: true,
            },
          },
        },
      });

      res.status(200).json({
        status: 'success',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const data = updateProfileSchema.parse(req.body);

      const payload: any = {};
      if (data.name) payload.name = data.name;
      if (data.password) {
        payload.passwordHash = await AuthService.hashPassword(data.password);
      }

      const updated = await prisma.user.update({
        where: { id: authReq.user?.userId },
        data: payload,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });

      res.status(200).json({
        status: 'success',
        data: updated,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }
}
