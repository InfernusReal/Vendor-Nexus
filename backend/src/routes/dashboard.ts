import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/admin', authorize('ADMIN'), DashboardController.adminSummary);
router.get('/admin/trend', authorize('ADMIN'), DashboardController.adminTrend);
router.get('/admin/activity', authorize('ADMIN'), DashboardController.adminActivity);
router.get('/vendor', authorize('ADMIN', 'VENDOR_USER'), DashboardController.vendorSummary);

export default router;
