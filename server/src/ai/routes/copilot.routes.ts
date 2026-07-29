import { Router } from 'express';
import { authenticateJWT } from '../../middleware/authMiddleware';
import { CopilotController } from '../controllers/copilot.controller';

const router = Router();

// All copilot routes require authenticated JWT session
router.use(authenticateJWT);

router.post('/chat/stream', CopilotController.streamChat);
router.get('/conversations', CopilotController.getConversations);
router.get('/conversations/:id', CopilotController.getConversationById);
router.delete('/conversations/:id', CopilotController.deleteConversation);
router.post('/messages/:id/feedback', CopilotController.feedbackMessage);

export default router;
