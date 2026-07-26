import { Router } from "express"
import { userController } from "../controllers/userController"
import { authenticateJWT } from "../middleware/authMiddleware"

const router = Router()

// All user routes require valid JWT authentication
router.use(authenticateJWT)

router.get("/profile", userController.getProfile)
router.patch("/profile", userController.updateProfile)
router.patch("/preferences", userController.updatePreferences)
router.patch("/avatar", userController.updateAvatar)
router.patch("/theme", userController.updateTheme)
router.patch("/notifications", userController.updateNotifications)
router.patch("/ai-preferences", userController.updateAiPreferences)

router.get("/sessions", userController.getSessions)
router.delete("/sessions", userController.logoutAllSessions)

router.delete("/account", userController.deleteAccount)

export default router
