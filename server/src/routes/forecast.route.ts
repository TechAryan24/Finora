import { Router } from 'express';
import { authenticateJWT } from '../middleware/authMiddleware';
import { forecastController } from '../controllers/forecast.controller';

const router = Router();

// Require JWT authentication for all forecast endpoints
router.use(authenticateJWT);

router.get('/', (req, res) => forecastController.getForecast(req, res));
router.get('/audit', (req, res) => forecastController.getAuditTrace(req, res));
router.post('/recalculate', (req, res) => forecastController.recalculateForecast(req, res));

export default router;
