import { Router } from 'express';
import { VendorController } from '../controllers/vendorController';
import { authenticate, authorize, validateVendorOwnership } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN'), VendorController.list);
router.post('/', authorize('ADMIN'), VendorController.create);
router.get('/:id', authorize('ADMIN', 'VENDOR_USER'), validateVendorOwnership, VendorController.getById);
router.put('/:id', authorize('ADMIN'), VendorController.update);
router.delete('/:id', authorize('ADMIN'), VendorController.delete);
router.post('/:id/status', authorize('ADMIN'), VendorController.updateStatus);

export default router;
