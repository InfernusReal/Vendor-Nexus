import { Request, Response, NextFunction } from 'express';
import { AttachmentEntity } from '@prisma/client';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { config } from '../config/config';

const attachmentSchema = z.object({
  entityType: z.enum(['VENDOR', 'ORDER', 'INVOICE']),
  entityId: z.string().min(1),
});

const downloadQuerySchema = z.object({
  download: z.enum(['true', 'false']).optional(),
});

const resolveVendorForEntity = async (entityType: AttachmentEntity, entityId: string): Promise<string | null> => {
  if (entityType === 'VENDOR') {
    return entityId;
  }

  if (entityType === 'ORDER') {
    const order = await prisma.order.findUnique({
      where: { id: entityId },
      select: { vendorId: true },
    });
    return order?.vendorId || null;
  }

  if (entityType === 'INVOICE') {
    const invoice = await prisma.invoice.findUnique({
      where: { id: entityId },
      select: { vendorId: true },
    });
    return invoice?.vendorId || null;
  }

  return null;
};

const ensureAttachmentPermissions = async (
  entityType: AttachmentEntity,
  entityId: string,
  user: AuthenticatedRequest['user'],
): Promise<void> => {
  if (!user || user.role === 'ADMIN') {
    return;
  }

  const vendorId = await resolveVendorForEntity(entityType, entityId);
  if (!vendorId) {
    throw new AppError('Referenced entity not found', 404);
  }

  if (vendorId !== user.vendorId) {
    throw new AppError('You can only work with attachments for your vendor', 403);
  }
};

const ensureUploadPath = (): string => {
  const absolutePath = path.isAbsolute(config.uploadPath)
    ? config.uploadPath
    : path.resolve(config.uploadPath);

  if (!fs.existsSync(absolutePath)) {
    fs.mkdirSync(absolutePath, { recursive: true });
  }

  return absolutePath;
};

export class AttachmentController {
  static async upload(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;
      const { entityType, entityId } = attachmentSchema.parse(req.body);

      if (!authReq.user) {
        return next(new AppError('User context missing', 401));
      }

      if (!req.file) {
        return next(new AppError('File is required', 400));
      }

      await ensureAttachmentPermissions(entityType as AttachmentEntity, entityId, authReq.user);

      const storagePath = path.relative(process.cwd(), req.file.path);

      const attachment = await prisma.attachment.create({
        data: {
          entityType: entityType as AttachmentEntity,
          entityId,
          filename: req.file.originalname,
          filePath: storagePath,
          fileSize: req.file.size,
          mimeType: req.file.mimetype,
          uploadedBy: authReq.user.userId,
        },
      });

      res.status(201).json({
        status: 'success',
        data: { attachment },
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
      const { download } = downloadQuerySchema.parse(req.query);

      if (!authReq.user) {
        return next(new AppError('User context missing', 401));
      }

      const attachment = await prisma.attachment.findUnique({
        where: { id: req.params.id },
      });

      if (!attachment) {
        return next(new AppError('Attachment not found', 404));
      }

      await ensureAttachmentPermissions(attachment.entityType, attachment.entityId, authReq.user);

      const absolutePath = path.isAbsolute(attachment.filePath)
        ? attachment.filePath
        : path.resolve(attachment.filePath);

      if (!fs.existsSync(absolutePath)) {
        return next(new AppError('File not found on server', 404));
      }

      if (download === 'true') {
        return res.download(absolutePath, attachment.filename);
      }

      res.status(200).json({
        status: 'success',
        data: { attachment },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return next(new AppError(error.errors[0].message, 400));
      }
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as AuthenticatedRequest;

      if (!authReq.user) {
        return next(new AppError('User context missing', 401));
      }

      const attachment = await prisma.attachment.findUnique({
        where: { id: req.params.id },
      });

      if (!attachment) {
        return next(new AppError('Attachment not found', 404));
      }

      await ensureAttachmentPermissions(attachment.entityType, attachment.entityId, authReq.user);

      const absolutePath = path.isAbsolute(attachment.filePath)
        ? attachment.filePath
        : path.resolve(attachment.filePath);

      try {
        if (fs.existsSync(absolutePath)) {
          await fs.promises.unlink(absolutePath);
        }
      } catch (fileError) {
        // Log and continue with DB deletion
        console.warn(`Unable to delete file ${absolutePath}`, fileError);
      }

      await prisma.attachment.delete({ where: { id: req.params.id } });

      res.status(200).json({
        status: 'success',
        message: 'Attachment deleted',
      });
    } catch (error) {
      next(error);
    }
  }
}

// Ensure upload path exists on startup
ensureUploadPath();
