import mongoose from "mongoose";
import { httpError } from "../utils/httpError.js";

export function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(httpError(400, "INVALID_ID", "Invalid ObjectId"));
  }
  next();
}
