import { Router } from 'express';
import { receiptController } from '../controllers/receipt.controller';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticateJWT);

router.post('/scan', (req, res) => receiptController.scanReceipt(req, res));
router.post('/confirm', (req, res) => receiptController.confirmReceipt(req, res));

export default router;
