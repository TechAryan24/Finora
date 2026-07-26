import { Router } from 'express';
import { transactionController } from '../controllers/transaction.controller';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

// All transaction routes require authentication
router.use(authenticateJWT);

router.post('/', (req, res) => transactionController.createTransaction(req, res));
router.get('/', (req, res) => transactionController.getTransactions(req, res));
router.get('/export/csv', (req, res) => transactionController.exportCSV(req, res));
router.post('/transfer', (req, res) => transactionController.transfer(req, res));
router.post('/parse-voice', (req, res) => transactionController.parseVoice(req, res));
router.delete('/bulk', (req, res) => transactionController.bulkDelete(req, res));

router.get('/:id', (req, res) => transactionController.getTransactionById(req, res));
router.patch('/:id', (req, res) => transactionController.updateTransaction(req, res));
router.delete('/:id', (req, res) => transactionController.deleteTransaction(req, res));

export default router;
