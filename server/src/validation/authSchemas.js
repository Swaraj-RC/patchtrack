import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(72),
  role: z.enum(["Admin", "Analyst", "Developer"]).optional()
}).refine((value) => value.role !== "Admin", {
  message: "Users cannot self-register as Admin",
  path: ["role"]
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72)
});
