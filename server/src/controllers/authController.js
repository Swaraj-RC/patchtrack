import { loginUser, registerUser, publicUser } from "../services/authService.js";

function setTokenCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    res.status(201).json({ success: true, data: { user } });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    setTokenCookie(res, result.token);
    res.json({ success: true, data: { user: result.user } });
  } catch (error) { next(error); }
}

export function logout(req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
  });
  res.json({ success: true, data: { message: "Logged out" } });
}

export function me(req, res) {
  res.json({ success: true, data: { user: publicUser(req.user) } });
}
