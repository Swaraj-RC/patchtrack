import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { list, getOne } from "../controllers/teamController.js";

const router = Router();
router.use(requireAuth);
router.get("/", list);
router.get("/:id", getOne);

export default router;
