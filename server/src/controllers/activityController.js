import mongoose from "mongoose";
import { httpError } from "../utils/httpError.js";
import { listActivities } from "../services/activityService.js";

export async function list(req, res, next) {
  try {
    res.json({ success: true, data: { activities: await listActivities(req.params.id) } });
  } catch (error) { next(error); }
}

export async function listForVulnerability(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, "INVALID_ID", "Invalid ObjectId");
    res.json({ success: true, data: { activities: await listActivities(req.params.id) } });
  } catch (error) { next(error); }
}
