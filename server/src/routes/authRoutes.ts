import { Router } from "express"
import { authController } from "../controllers/authController"
import { authenticateJWT } from "../middleware/authMiddleware"

const router = Router()

// Public authentication routes
router.post("/register", authController.register)
router.post("/login", authController.login)

// Protected authentication routes
router.get("/me", authenticateJWT, authController.getCurrentUser)
router.post("/logout", authenticateJWT, authController.logout)
router.post("/change-password", authenticateJWT, authController.changePassword)

export default router
