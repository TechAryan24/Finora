import { Router } from "express"
import { currencyController } from "../controllers/currency.controller"

const router = Router()

router.get("/rates", currencyController.getRates)
router.get("/supported", currencyController.getSupported)

export default router
