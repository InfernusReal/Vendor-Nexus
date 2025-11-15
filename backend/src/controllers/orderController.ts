import { Request, Response, NextFunction } from 'express';
import { Prisma, OrderStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { config } from '../config/config';
import { v4 as uuidv4 } from 'uuid';

const orderQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(['NEW', 'IN_PROGRESS', 'AWAITING_VENDOR', 'AWAITING_APPROVAL', 'COMPLETED', 'CANCELLED']).optional(),
  vendorId: z.string().optional(),
  minAmount: z.coerce.number().nonnegative().optional(),
  maxAmount: z.coerce.number().nonnegative().optional(),
  dueBefore: z.string().datetime().optional(),
  dueAfter: z.string().datetime().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

const orderPayloadSchema = z.object({
  vendorId: z.string().min(1),
  title: z.string().min(2),
  description: z.string().optional(),
  referenceCode: z.string().optional(),
  amount: z.coerce.number().positive(),
  currency: z.string().min(3).max(3).default(config.defaultCurrency),
  dueDate: z.string().datetime().optional(),
  status: z.enum(['NEW', 'IN_PROGRESS', 'AWAITING_VENDOR', 'AWAITING_APPROVAL', 'COMPLETED', 'CANCELLED']).optional(),
});

const orderStatusSchema = z.object({
  status: z.enum(['NEW', 'IN_PROGRESS', 'AWAITING_VENDOR', 'AWAITING_APPROVAL', 'COMPLETED', 'CANCELLED']),
});

const orderInclude = {
  vendor: {
    select: {
      id: true,
      name: true,
      status: true,
    },
  },
  invoices: {
    select: {
      id: true,
      invoiceNumber: true,
      status: true,
      amount: true,
      vendorPaymentConfirmedAt: true,
    },
  },
  creator: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

const ensureOrderAccess = async (orderId: string, user: AuthenticatedRequest['user']): Promise<void> => {
  if (!user || user.role === 'ADMIN') {
    return;
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { vendorId: true },
  });

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.vendorId !== user.vendorId) {
    throw new AppError('You can only access your own orders', 403);
  }
};

export class OrderController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const params = orderQuerySchema.parse(req.query);
      const authReq = req as AuthenticatedRequest;
      const where: Prisma.OrderWhereInput = {};

      if (authReq.user?.role === 'VENDOR_USER') {
        where.vendorId = authReq.user.vendorId || undefined;
      } else if (params.vendorId) {
        where.vendorId = params.vendorId;
      }

      if (params.status) {
        where.status = params.status as OrderStatus;
      }

      if (params.search) {
        where.OR = [
          { title: { contains: params.search } },
          { description: { contains: params.search } },
          { referenceCode: { contains: params.search } },
        ];
      }

      if (params.minAmount !== undefined || params.maxAmount !== undefined) {
        const amountFilter: Prisma.DecimalFilter = {};
        if (params.minAmount !== undefined) {
          amountFilter.gte = params.minAmount;
        }
        if (params.maxAmount !== undefined) {
          amountFilter.lte = params.maxAmount;
        }
        where.amount = amountFilter;
      }

      if (params.dueBefore || params.dueAfter) {
        const dueFilter: Prisma.DateTimeNullableFilter = {};
        if (params.dueAfter) {
          dueFilter.gte = new Date(params.dueAfter);
        }
        if (params.dueBefore) {
          dueFilter.lte = new Date(params.dueBefore);
        }
        where.dueDate = dueFilter;
      }

      const [orders, total] = await prisma.$transaction([
        prisma.order.findMany({
          where,
          include: orderInclude,
          skip: (params.page - 1) * params.pageSize,
          take: params.pageSize,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.order.count({ where }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          items: orders,
          pagination: {
            page: params.page,
            pageSize: params.pageSize,
            total,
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

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payload = orderPayloadSchema.parse(req.body);
      const authReq = req as AuthenticatedRequest;

      if (!authReq.user) {
        return next(new AppError('User context missing', 401));
      }

      const referenceCode = payload.referenceCode || `PO-${uuidv4().slice(0, 8).toUpperCase()}`;

      const createdOrder = await prisma.$transaction(async (tx) => {
        const order = await tx.order.create({
          data: {
            vendorId: payload.vendorId,
            title: payload.title,
            description: payload.description,
            referenceCode,
            amount: payload.amount,
            currency: payload.currency,
            dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
            status: 'AWAITING_VENDOR',
            createdBy: authReq.user!.userId,
          },
        });

        await tx.invoice.create({
          data: {
            invoiceNumber: `INV-${referenceCode}`,
            orderId: order.id,
            vendorId: order.vendorId,
            amount: order.amount,
            currency: order.currency,
            status: 'SUBMITTED',
            submittedAt: new Date(),
          },
        });

        return order;
      });

      const order = await prisma.order.findUnique({
        where: { id: createdOrder.id },
        include: orderInclude,
      });

      if (!order) {
        return next(new AppError('Order not found after creation', 500));
      }

      res.status(201).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      await ensureOrderAccess(req.params.id, authReq.user);

      const order = await prisma.order.findUnique({
        where: { id: req.params.id },
        include: {
          ...orderInclude,
          invoices: {
            include: {
              vendor: {
                select: { id: true, name: true },
              },
            },
          },
        },
      });

      if (!order) {
        return next(new AppError('Order not found', 404));
      }

      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payload = orderPayloadSchema.partial().parse(req.body);

      const order = await prisma.order.update({
        where: { id: req.params.id },
        data: {
          ...payload,
          dueDate: payload.dueDate ? new Date(payload.dueDate) : undefined,
        },
        include: orderInclude,
      });

      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return next(new AppError('Order not found', 404));
      }
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = orderStatusSchema.parse(req.body);

      const order = await prisma.order.update({
        where: { id: req.params.id },
        data: { status },
        include: orderInclude,
      });

      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return next(new AppError('Order not found', 404));
      }
      next(error);
    }
  }

  static async vendorConfirm(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      await ensureOrderAccess(req.params.id, authReq.user);

      const current = await prisma.order.findUnique({
        where: { id: req.params.id },
        select: { status: true },
      });

      if (!current) {
        return next(new AppError('Order not found', 404));
      }

      if (current.status !== 'AWAITING_VENDOR') {
        return next(new AppError('Order cannot be confirmed in its current status', 400));
      }

      const order = await prisma.order.update({
        where: { id: req.params.id },
        data: {
          status: 'IN_PROGRESS',
          vendorConfirmedAt: new Date(),
        },
        include: orderInclude,
      });

      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  }

  static async vendorComplete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      await ensureOrderAccess(req.params.id, authReq.user);

      const current = await prisma.order.findUnique({
        where: { id: req.params.id },
        select: { status: true },
      });

      if (!current) {
        return next(new AppError('Order not found', 404));
      }

      if (current.status !== 'IN_PROGRESS') {
        return next(new AppError('Order cannot be marked complete in its current status', 400));
      }

      const order = await prisma.order.update({
        where: { id: req.params.id },
        data: {
          status: 'AWAITING_APPROVAL',
          vendorCompletedAt: new Date(),
        },
        include: orderInclude,
      });

      res.status(200).json({
        status: 'success',
        data: { order },
      });
    } catch (error) {
      next(error);
    }
  }
}
