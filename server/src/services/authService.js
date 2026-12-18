import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { httpError } from "../utils/httpError.js";

export async function registerUser(input) {
  if (input.role === "Admin") throw httpError(400, "VALIDATION_ERROR", "Users cannot self-register as Admin");
  const existing = await User.findOne({ email: input.email.toLowerCase() });
  if (existing) throw httpError(409, "EMAIL_EXISTS", "Email is already registered");
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
    role: input.role || "Developer"
  });
  return publicUser(user);
}

export async function loginUser(input) {
  const user = await User.findOne({ email: input.email.toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw httpError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
  return { token, user: publicUser(user) };
}

export function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}
