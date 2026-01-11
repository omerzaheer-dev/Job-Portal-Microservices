import type { CookieOptions } from "express";
const accessTokenOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "none",
  maxAge: 3 * 60 * 60 * 1000, // 3 hours
};
const refreshTokenOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "none",
  maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days
};
export { accessTokenOptions, refreshTokenOptions };
