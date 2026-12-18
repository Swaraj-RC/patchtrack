import { Router } from "express";
import authRoutes from "./authRoutes.js";
import vulnerabilityRoutes from "./vulnerabilityRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import teamRoutes from "./teamRoutes.js";
import activityRoutes from "./activityRoutes.js";

const router = Router();
router.use("/auth", authRoutes);
router.use("/vulnerabilities", vulnerabilityRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/team", teamRoutes);
router.use("/activities", activityRoutes);

export default router;

