import { Router } from 'express';
import { OrderController } from '../controllers/orderController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'VENDOR_USER'), OrderController.list);
router.post('/', authorize('ADMIN'), OrderController.create);
router.get('/:id', authorize('ADMIN', 'VENDOR_USER'), OrderController.getById);
router.put('/:id', authorize('ADMIN'), OrderController.update);
router.put('/:id/status', authorize('ADMIN'), OrderController.updateStatus);
router.put('/:id/vendor/confirm', authorize('ADMIN', 'VENDOR_USER'), OrderController.vendorConfirm);
router.put('/:id/vendor/complete', authorize('ADMIN', 'VENDOR_USER'), OrderController.vendorComplete);

export default router;
