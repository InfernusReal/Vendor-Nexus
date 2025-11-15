import { Router } from 'express';
import { InvoiceController } from '../controllers/invoiceController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'VENDOR_USER'), InvoiceController.list);
router.post('/', authorize('ADMIN', 'VENDOR_USER'), InvoiceController.create);
router.get('/:id/pdf', authorize('ADMIN', 'VENDOR_USER'), InvoiceController.downloadPdf);
router.get('/:id', authorize('ADMIN', 'VENDOR_USER'), InvoiceController.getById);
router.put('/:id/status', authorize('ADMIN'), InvoiceController.updateStatus);
router.put('/:id/vendor/payment-confirm', authorize('ADMIN', 'VENDOR_USER'), InvoiceController.vendorPaymentConfirm);

export default router;
