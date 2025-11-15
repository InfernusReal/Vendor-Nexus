import { Request, Response, NextFunction } from 'express';
import { Prisma, InvoiceStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { config } from '../config/config';
import { streamInvoicePdf } from '../utils/pdf/invoicePdf';

const invoiceQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PAID']).optional(),
  vendorId: z.string().optional(),
  submittedAfter: z.string().datetime().optional(),
  submittedBefore: z.string().datetime().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

const invoicePayloadSchema = z.object({
  orderId: z.string().min(1),
  vendorId: z.string().min(1),
  invoiceNumber: z.string().min(1),
  amount: z.coerce.number().positive(),
  currency: z.string().min(3).max(3).default(config.defaultCurrency),
  notes: z.string().optional(),
  status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PAID']).optional(),
});

const invoiceStatusSchema = z.object({
  status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PAID']),
  rejectedReason: z.string().optional(),
  paidAt: z.string().datetime().optional(),
});

const vendorPaymentConfirmSchema = z.object({
  confirmed: z.boolean().default(true),
});

const invoiceInclude = {
  vendor: {
    select: {
      id: true,
      name: true,
      country: true,
      city: true,
      industry: true,
    },
  },
  order: {
    select: {
      id: true,
      referenceCode: true,
      title: true,
      description: true,
      dueDate: true,
    },
  },
};

const ensureInvoiceAccess = async (invoiceId: string, user: AuthenticatedRequest['user']): Promise<void> => {
  if (!user || user.role === 'ADMIN') {
    return;
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: { vendorId: true },
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }

  if (invoice.vendorId !== user.vendorId) {
    throw new AppError('You can only access your own invoices', 403);
  }
};

export class InvoiceController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const params = invoiceQuerySchema.parse(req.query);
      const authReq = req as AuthenticatedRequest;
      const where: Prisma.InvoiceWhereInput = {};

      if (authReq.user?.role === 'VENDOR_USER') {
        where.vendorId = authReq.user.vendorId || undefined;
      } else if (params.vendorId) {
        where.vendorId = params.vendorId;
      }

      if (params.status) {
        where.status = params.status as InvoiceStatus;
      }

      if (params.search) {
        where.OR = [
          { invoiceNumber: { contains: params.search } },
          { order: { referenceCode: { contains: params.search } } },
          { vendor: { name: { contains: params.search } } },
        ];
      }

      if (params.submittedAfter || params.submittedBefore) {
        const submittedFilter: Prisma.DateTimeFilter = {};
        if (params.submittedAfter) {
          submittedFilter.gte = new Date(params.submittedAfter);
        }
        if (params.submittedBefore) {
          submittedFilter.lte = new Date(params.submittedBefore);
        }
        where.submittedAt = submittedFilter;
      }

      const [invoices, total] = await prisma.$transaction([
        prisma.invoice.findMany({
          where,
          include: invoiceInclude,
          skip: (params.page - 1) * params.pageSize,
          take: params.pageSize,
          orderBy: { submittedAt: 'desc' },
        }),
        prisma.invoice.count({ where }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          items: invoices,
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
      const payload = invoicePayloadSchema.parse(req.body);
      const authReq = req as AuthenticatedRequest;

      if (authReq.user?.role === 'VENDOR_USER' && authReq.user.vendorId !== payload.vendorId) {
        return next(new AppError('You can only submit invoices for your vendor account', 403));
      }

      const order = await prisma.order.findUnique({
        where: { id: payload.orderId },
        select: { vendorId: true },
      });

      if (!order) {
        return next(new AppError('Related order not found', 404));
      }

      if (order.vendorId !== payload.vendorId) {
        return next(new AppError('Order does not belong to the specified vendor', 400));
      }

      const invoice = await prisma.invoice.create({
        data: {
          ...payload,
          submittedAt: new Date(),
          status: payload.status || 'SUBMITTED',
        },
        include: invoiceInclude,
      });

      res.status(201).json({
        status: 'success',
        data: { invoice },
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
      await ensureInvoiceAccess(req.params.id, authReq.user);

      const invoice = await prisma.invoice.findUnique({
        where: { id: req.params.id },
        include: {
          ...invoiceInclude,
          order: {
            include: {
              vendor: { select: { id: true, name: true } },
            },
          },
        },
      });

      if (!invoice) {
        return next(new AppError('Invoice not found', 404));
      }

      res.status(200).json({
        status: 'success',
        data: { invoice },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payload = invoiceStatusSchema.parse(req.body);

      const invoice = await prisma.invoice.update({
        where: { id: req.params.id },
        data: {
          status: payload.status,
          rejectedReason: payload.rejectedReason,
          approvedAt: payload.status === 'APPROVED' ? new Date() : undefined,
          paidAt: payload.status === 'PAID' ? (payload.paidAt ? new Date(payload.paidAt) : new Date()) : undefined,
        },
        include: invoiceInclude,
      });

      res.status(200).json({
        status: 'success',
        data: { invoice },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return next(new AppError('Invoice not found', 404));
      }
      next(error);
    }
  }

  static async vendorPaymentConfirm(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      await ensureInvoiceAccess(req.params.id, authReq.user);
      vendorPaymentConfirmSchema.parse(req.body || {});

      const existing = await prisma.invoice.findUnique({
        where: { id: req.params.id },
        select: { status: true, vendorPaymentConfirmedAt: true },
      });

      if (!existing) {
        return next(new AppError('Invoice not found', 404));
      }

      if (existing.status !== 'PAID') {
        return next(new AppError('Invoice must be marked as paid before vendor confirmation', 400));
      }

      if (existing.vendorPaymentConfirmedAt) {
        return next(new AppError('Payment already confirmed by vendor', 400));
      }

      const invoice = await prisma.invoice.update({
        where: { id: req.params.id },
        data: { vendorPaymentConfirmedAt: new Date() },
        include: invoiceInclude,
      });

      res.status(200).json({
        status: 'success',
        data: { invoice },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }

  static async downloadPdf(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      await ensureInvoiceAccess(req.params.id, authReq.user);

      const invoice = await prisma.invoice.findUnique({
        where: { id: req.params.id },
        include: invoiceInclude,
      });

      if (!invoice) {
        return next(new AppError('Invoice not found', 404));
      }

      streamInvoicePdf(invoice, res);
    } catch (error) {
      next(error);
    }
  }
}
