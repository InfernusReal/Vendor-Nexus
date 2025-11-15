import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/me', UserController.getMe);
router.put('/me', UserController.updateMe);
router.get('/', authorize('ADMIN'), UserController.list);

export default router;
