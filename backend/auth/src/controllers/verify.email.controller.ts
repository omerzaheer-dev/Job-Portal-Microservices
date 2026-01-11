import type { Request, Response } from "express";
import { User } from "../models/user.model.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";
import { ApiError } from "../utils/ApiError.ts";
import { hashToken } from "../utils/tokens.ts";
export const VerifyUserEmail = asyncHandler(async (req: Request, res: Response) => {
  const tokenRaw = Array.isArray(req.query.token) ? req.query.token[0] : req.query.token;
  const emailRaw = Array.isArray(req.query.email) ? req.query.email[0] : req.query.email;
  console.log("e", emailRaw);
  console.log("a", tokenRaw);

  if (!tokenRaw || !emailRaw || typeof tokenRaw !== "string" || typeof emailRaw !== "string") {
    throw new ApiError(400, "Missing token or email in URL.");
  }

  // const { token } = req.query;
  // const encodedEmail = req?.query?.email;

  const email = decodeURIComponent(emailRaw);
  if (!tokenRaw || !email) {
    throw new ApiError(400, "Missing token or email in URL.");
  }
  const tokenHash = hashToken(tokenRaw);

  const user = await User.findOne({
    email,
    emailVerificationToken: tokenHash,
  });
  if (!user) throw new ApiError(405, "Expired or Invalid.");
  if (user.emailVerificationTokenExpiry && user.emailVerificationTokenExpiry < new Date()) {
    throw new ApiError(409, "Expired email verification token.");
  }
  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationTokenExpiry = undefined;
  await user.save();
  return res.status(200).json(new ApiResponse(200, {}, "Email verified successfully"));
});
