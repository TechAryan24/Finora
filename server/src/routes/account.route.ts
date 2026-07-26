import { Router } from 'express';
import { accountController } from '../controllers/account.controller';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

// All account routes require authentication
router.use(authenticateJWT);

router.post('/', accountController.createAccount);
router.get('/', accountController.getAccounts);
router.get('/summary', accountController.getAccountSummary);

router.post('/transfer', accountController.transfer);

import { transactionController } from '../controllers/transaction.controller';

router.get('/:accountId/transactions', (req, res) => transactionController.getAccountTransactions(req, res));
router.get('/:id', accountController.getAccountById);
router.patch('/:id', accountController.updateAccount);
router.delete('/:id', accountController.deleteAccount);
router.patch('/:id/default', accountController.setDefaultAccount);

export default router;
