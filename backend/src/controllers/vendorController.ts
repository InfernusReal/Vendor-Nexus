import { Request, Response, NextFunction } from 'express';
import { Prisma, VendorStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';

const vendorQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']).optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(['name', 'createdAt', 'status']).default('createdAt').optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc').optional(),
});

const vendorPayloadSchema = z.object({
  name: z.string().min(2),
  legalName: z.string().optional(),
  industry: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  taxId: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']).optional(),
  logoUrl: z.string().url().optional(),
  companySize: z.string().optional(),
  tags: z.array(z.object({
    tag: z.string().min(1),
    color: z.string().optional(),
  })).optional(),
});

const statusSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']),
  note: z.string().optional(),
});

const includeVendor = {
  tags: true,
  notes: {
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' as const },
  },
  users: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      lastLogin: true,
    },
  },
  _count: {
    select: {
      orders: true,
      invoices: true,
    },
  },
};

export class VendorController {
  static async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, status, page, pageSize, sortBy, sortOrder } = vendorQuerySchema.parse(req.query);

      const where: Prisma.VendorWhereInput = {};

      if (status) {
        where.status = status as VendorStatus;
      }

      if (search) {
        where.OR = [
          { name: { contains: search } },
          { legalName: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } },
          { industry: { contains: search } },
        ];
      }

      const [vendors, total] = await prisma.$transaction([
        prisma.vendor.findMany({
          where,
          include: includeVendor,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        }),
        prisma.vendor.count({ where }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          items: vendors,
          pagination: {
            page,
            pageSize,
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
      const payload = vendorPayloadSchema.parse(req.body);
      const { tags, ...vendorData } = payload;

      const vendor = await prisma.vendor.create({
        data: {
          ...vendorData,
          tags: tags
            ? {
                create: tags.map((tag) => ({
                  tag: tag.tag,
                  color: tag.color || '#007bff',
                })),
              }
            : undefined,
        },
        include: includeVendor,
      });

      res.status(201).json({
        status: 'success',
        data: { vendor },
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
      const { id } = req.params;
      const vendor = await prisma.vendor.findUnique({
        where: { id },
        include: includeVendor,
      });

      if (!vendor) {
        return next(new AppError('Vendor not found', 404));
      }

      res.status(200).json({
        status: 'success',
        data: { vendor },
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const payload = vendorPayloadSchema.partial().parse(req.body);
      const { tags, ...vendorData } = payload;

      const vendor = await prisma.vendor.update({
        where: { id },
        data: {
          ...vendorData,
          tags: tags
            ? {
                deleteMany: {},
                create: tags.map((tag) => ({
                  tag: tag.tag,
                  color: tag.color || '#007bff',
                })),
              }
            : undefined,
        },
        include: includeVendor,
      });

      res.status(200).json({
        status: 'success',
        data: { vendor },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return next(new AppError('Vendor not found', 404));
      }
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const [orderCount, invoiceCount] = await Promise.all([
        prisma.order.count({ where: { vendorId: id } }),
        prisma.invoice.count({ where: { vendorId: id } }),
      ]);

      if (orderCount > 0 || invoiceCount > 0) {
        return next(new AppError('Vendor cannot be deleted while linked to orders or invoices', 400));
      }

      await prisma.vendor.delete({ where: { id } });

      res.status(200).json({
        status: 'success',
        message: 'Vendor deleted successfully',
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return next(new AppError('Vendor not found', 404));
      }
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, note } = statusSchema.parse(req.body);
      const authenticatedReq = req as AuthenticatedRequest;

      const vendor = await prisma.vendor.update({
        where: { id },
        data: { status },
        include: includeVendor,
      });

      if (note && authenticatedReq.user) {
        await prisma.vendorNote.create({
          data: {
            vendorId: id,
            note,
            createdBy: authenticatedReq.user.userId,
            isInternal: true,
          },
        });
      }

      res.status(200).json({
        status: 'success',
        data: { vendor },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return next(new AppError('Vendor not found', 404));
      }
      next(error);
    }
  }
}
