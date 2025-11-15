import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/database';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export class DashboardController {
  static async adminSummary(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const now = new Date();
      const last30Days = new Date(now);
      last30Days.setDate(now.getDate() - 30);

      const [
        totalVendors,
        pendingVendors,
        activeVendors,
        openOrders,
        overdueOrders,
        pendingInvoices,
        underReviewInvoices,
        approvedInvoicesLast30,
        invoiceSum,
      ] = await prisma.$transaction([
        prisma.vendor.count(),
        prisma.vendor.count({ where: { status: 'PENDING' } }),
        prisma.vendor.count({ where: { status: 'APPROVED' } }),
        prisma.order.count({
          where: { status: { notIn: ['COMPLETED', 'CANCELLED'] } },
        }),
        prisma.order.count({
          where: {
            status: { notIn: ['COMPLETED', 'CANCELLED'] },
            dueDate: { lt: now },
          },
        }),
        prisma.invoice.count({ where: { status: 'SUBMITTED' } }),
        prisma.invoice.count({ where: { status: 'UNDER_REVIEW' } }),
        prisma.invoice.count({
          where: { status: 'APPROVED', updatedAt: { gte: last30Days } },
        }),
        prisma.invoice.aggregate({
          _sum: {
            amount: true,
          },
          where: {
            status: {
              in: ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'],
            },
          },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          cards: {
            totalVendors,
            pendingVendors,
            activeVendors,
            openOrders,
            overdueOrders,
            pendingInvoices,
            invoicesUnderReview: underReviewInvoices,
            invoicesApprovedLast30: approvedInvoicesLast30,
            outstandingInvoiceAmount: invoiceSum._sum.amount || 0,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async vendorSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const vendorIdFromQuery = typeof req.query.vendorId === 'string' ? req.query.vendorId : undefined;
      const vendorId = authReq.user?.role === 'ADMIN' ? vendorIdFromQuery : authReq.user?.vendorId;

      if (!vendorId) {
        return next(new AppError('Vendor ID is required', 400));
      }

      const now = new Date();
      const last30Days = new Date(now);
      last30Days.setDate(now.getDate() - 30);

      const [
        openOrders,
        completedRecentOrders,
        pendingInvoices,
        approvedInvoices,
        outstandingSum,
      ] = await prisma.$transaction([
        prisma.order.count({
          where: {
            vendorId,
            status: { notIn: ['COMPLETED', 'CANCELLED'] },
          },
        }),
        prisma.order.count({
          where: {
            vendorId,
            status: 'COMPLETED',
            updatedAt: { gte: last30Days },
          },
        }),
        prisma.invoice.count({
          where: {
            vendorId,
            status: 'SUBMITTED',
          },
        }),
        prisma.invoice.count({
          where: {
            vendorId,
            status: 'APPROVED',
            updatedAt: { gte: last30Days },
          },
        }),
        prisma.invoice.aggregate({
          _sum: {
            amount: true,
          },
          where: {
            vendorId,
            status: {
              in: ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'],
            },
          },
        }),
      ]);

      res.status(200).json({
        status: 'success',
        data: {
          cards: {
            openOrders,
            completedOrdersLast30: completedRecentOrders,
            pendingInvoices,
            approvedInvoicesLast30: approvedInvoices,
            outstandingAmount: outstandingSum._sum.amount || 0,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async adminTrend(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const now = new Date();
      const months: { label: string; start: Date; end: Date }[] = [];

      for (let i = 5; i >= 0; i -= 1) {
        const year = now.getFullYear();
        const month = now.getMonth() - i;
        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 1);
        months.push({
          label: start.toLocaleString('default', { month: 'short' }),
          start,
          end,
        });
      }

      const since = months[0].start;

      const [completedOrders, paidInvoices] = await Promise.all([
        prisma.order.findMany({
          where: {
            status: 'COMPLETED',
            updatedAt: { gte: since },
          },
          select: {
            updatedAt: true,
            amount: true,
          },
        }),
        prisma.invoice.findMany({
          where: {
            status: 'PAID',
            paidAt: { gte: since },
          },
          select: {
            paidAt: true,
            amount: true,
          },
        }),
      ]);

      const dataset = months.map((bucket) => {
        const orderValue = completedOrders
          .filter((order) => order.updatedAt >= bucket.start && order.updatedAt < bucket.end)
          .reduce((sum, order) => sum + Number(order.amount), 0);

        const invoiceValue = paidInvoices
          .filter((invoice) => invoice.paidAt && invoice.paidAt >= bucket.start && invoice.paidAt < bucket.end)
          .reduce((sum, invoice) => sum + Number(invoice.amount), 0);

        return {
          month: bucket.label,
          completedOrderValue: orderValue,
          paidInvoiceValue: invoiceValue,
        };
      });

      res.status(200).json({
        status: 'success',
        data: {
          trend: dataset,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async adminActivity(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const [orders, invoices] = await Promise.all([
        prisma.order.findMany({
          orderBy: { updatedAt: 'desc' },
          take: 5,
          select: {
            referenceCode: true,
            status: true,
            updatedAt: true,
            vendor: { select: { name: true } },
          },
        }),
        prisma.invoice.findMany({
          orderBy: { updatedAt: 'desc' },
          take: 5,
          select: {
            invoiceNumber: true,
            status: true,
            updatedAt: true,
            vendor: { select: { name: true } },
          },
        }),
      ]);

      const entries = [
        ...orders.map((order) => ({
          type: 'ORDER' as const,
          title: `Order ${order.referenceCode}`,
          actor: order.vendor?.name || 'Vendor',
          status: order.status,
          timestamp: order.updatedAt,
        })),
        ...invoices.map((invoice) => ({
          type: 'INVOICE' as const,
          title: `Invoice ${invoice.invoiceNumber}`,
          actor: invoice.vendor?.name || 'Vendor',
          status: invoice.status,
          timestamp: invoice.updatedAt,
        })),
      ]
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, 8)
        .map((entry) => ({
          ...entry,
          timestamp: entry.timestamp.toISOString(),
        }));

      res.status(200).json({
        status: 'success',
        data: {
          entries,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
