import mongoose from "mongoose";
import { httpError } from "../utils/httpError.js";
import { listTeam, getTeamMember } from "../services/teamService.js";

export async function list(req, res, next) {
  try { res.json({ success: true, data: { members: await listTeam() } }); }
  catch (error) { next(error); }
}
export async function getOne(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, "INVALID_ID", "Invalid ObjectId");
    const member = await getTeamMember(req.params.id);
    if (!member) throw httpError(404, "NOT_FOUND", "Team member not found");
    res.json({ success: true, data: { member } });
  } catch (error) { next(error); }
}
