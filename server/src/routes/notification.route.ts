import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', (req, res) => notificationController.getNotifications(req, res));
router.patch('/read-all', (req, res) => notificationController.markAllAsRead(req, res));
router.patch('/:id/read', (req, res) => notificationController.markAsRead(req, res));
router.delete('/clear-all', (req, res) => notificationController.clearAll(req, res));
router.delete('/:id', (req, res) => notificationController.deleteNotification(req, res));

export default router;
