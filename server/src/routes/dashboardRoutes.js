import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { stats, severity, trends } from "../controllers/dashboardController.js";

const router = Router();
router.use(requireAuth);
router.get("/stats", stats);
router.get("/severity", severity);
router.get("/trends", trends);

export default router;
