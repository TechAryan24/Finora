import { Router } from 'express';
import { budgetController } from '../controllers/budget.controller';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

// Require auth
router.use(authenticateJWT);

router.get('/', (req, res) => budgetController.getBudgets(req, res));
router.get('/overview', (req, res) => budgetController.getMonthlyOverview(req, res));
router.get('/alerts', (req, res) => budgetController.getAlerts(req, res));
router.get('/activity', (req, res) => budgetController.getActivity(req, res));
router.get('/insights', (req, res) => budgetController.getInsights(req, res));
router.get('/bundle', (req, res) => budgetController.getUnifiedBundle(req, res));

router.post('/', (req, res) => budgetController.createBudget(req, res));
router.patch('/:id', (req, res) => budgetController.updateBudget(req, res));
router.delete('/:id', (req, res) => budgetController.deleteBudget(req, res));

export default router;
