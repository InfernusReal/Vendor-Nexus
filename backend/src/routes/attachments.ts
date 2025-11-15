import { Router } from 'express';
import { AttachmentController } from '../controllers/attachmentController';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.post(
  '/upload',
  authorize('ADMIN', 'VENDOR_USER'),
  upload.single('file'),
  AttachmentController.upload,
);

router.get('/:id', authorize('ADMIN', 'VENDOR_USER'), AttachmentController.getById);
router.delete('/:id', authorize('ADMIN', 'VENDOR_USER'), AttachmentController.delete);

export default router;
