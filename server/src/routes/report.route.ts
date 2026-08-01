import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticateJWT);

router.get('/summary',               (req, res) => reportController.getSummary(req, res));
router.get('/cash-flow',             (req, res) => reportController.getCashFlow(req, res));
router.get('/category-breakdown',    (req, res) => reportController.getCategoryBreakdown(req, res));
router.get('/monthly-trend',         (req, res) => reportController.getMonthlyTrend(req, res));
router.get('/largest-transactions',  (req, res) => reportController.getLargestTransactions(req, res));
router.get('/heatmap',               (req, res) => reportController.getHeatmap(req, res));
router.get('/recurring',             (req, res) => reportController.getRecurring(req, res));
router.get('/budget-vs-actual',      (req, res) => reportController.getBudgetVsActual(req, res));
router.get('/insights',              (req, res) => reportController.getInsights(req, res));
router.get('/health-score',          (req, res) => reportController.getHealthScore(req, res));
router.get('/home-feed',             (req, res) => reportController.getHomeFeed(req, res));

// Executive Report System Routes
router.post('/export',               (req, res) => reportController.exportReport(req, res));
router.post('/send-email',           (req, res) => reportController.sendEmailReport(req, res));

router.get('/preferences',           (req, res) => reportController.getPreferences(req, res));
router.put('/preferences',           (req, res) => reportController.updatePreferences(req, res));

router.get('/schedules',             (req, res) => reportController.getSchedules(req, res));
router.post('/schedules',            (req, res) => reportController.createSchedule(req, res));
router.delete('/schedules/:id',      (req, res) => reportController.deleteSchedule(req, res));

router.get('/history',               (req, res) => reportController.getHistory(req, res));
router.delete('/history/:id',        (req, res) => reportController.deleteHistoryItem(req, res));

export default router;
