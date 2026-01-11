import type { Request, Response } from "express";
import { User } from "../models/user.model.ts";
import { ApiError } from "../utils/ApiError.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";
import {
  generateEmailVerificationToken,
  generateRefreshToken,
  hashToken,
} from "../utils/tokens.ts";
import { refreshTokenOptions } from "../utils/cookies.ts";
import type { LoginInput } from "../schemas/user.schema.ts";

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const { identifier, password } = req.body as LoginInput;
  if ([identifier.toLowerCase(), password].some((f) => !f || String(f).trim() === "")) {
    throw new ApiError(400, "All fields are required");
  }
  const isMaybeEmail = identifier.includes("@");
  const query: any = isMaybeEmail
    ? { email: identifier.toLowerCase() }
    : { username: identifier.toLowerCase() };
  const user = await User.findOne({ ...query }).exec();
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }
  const passwordValid = await user.isPasswordValid(password);
  if (!passwordValid) {
    throw new ApiError(401, "Invalid credentials");
  }
  let verifyUrl = "";
  if (!user.isVerified) {
    const now = new Date();
    if (
      user.emailVerificationToken &&
      user.emailVerificationTokenExpiry &&
      user.emailVerificationTokenExpiry > now
    ) {
    } else {
      const { emailVerificationTokenRaw, emailVerificationToken, emailVerificationTokenExpiry } =
        await generateEmailVerificationToken();
      user.emailVerificationToken = emailVerificationToken;
      user.emailVerificationTokenExpiry = emailVerificationTokenExpiry;
      await user.save();
      verifyUrl = `${process.env.NODE_URL ?? ""}/api/users/verify-email?token=${emailVerificationTokenRaw}&email=${encodeURIComponent(
        user.email,
      )}`;
    }
  }
  const { tokenId, combined, tokenHash } = generateRefreshToken();
  const userAgent = (req.headers["user-agent"] as string) || undefined;
  const newTokenDoc = {
    tokenId,
    tokenHash,
    createdAt: new Date(),
    userAgent,
  };
  const incoming = req.cookies?.refreshToken as string | undefined;
  if (incoming) {
    const [incomingId, incomingTokenString] = incoming.split(".", 2);
    if (incomingId && incomingTokenString) {
      const incomingHash = hashToken(incomingTokenString);
      // Remove any refresh token that matches the incoming tokenHash (cleanup reused/stale tokens)
      // We ignore errors here to avoid leaking behavior to client
      await User.updateOne(
        {
          "refreshTokens.tokenId": incomingId,
          "refreshTokens.tokenHash": incomingHash,
        },
        {
          $pull: {
            refreshTokens: {
              tokenId: incomingId,
              tokenHash: incomingHash,
            },
          },
        },
      ).catch(() => {});

      await User.updateOne(
        { _id: user._id },
        {
          $pull: { refreshTokens: { $or: [{ tokenId: incomingId }, { tokenHash: incomingHash }] } },
        },
      ).catch(() => {});
      // always clear the cookie before issuing a new one to avoid confusion
      res.clearCookie("refreshToken", refreshTokenOptions);
    } else {
      // invalid cookie format: clear it
      res.clearCookie("refreshToken", refreshTokenOptions);
    }
  }
  await User.findByIdAndUpdate(
    user._id,
    { $push: { refreshTokens: newTokenDoc } },
    { new: false },
  ).exec();
  const accessToken = user.generateAccessToken();
  const publicUser = await User.findById(user._id)
    .select(
      "-password -refreshTokens -resetPasswordToken -resetPasswordTokenExpiry -emailVerificationToken -emailVerificationTokenExpiry -createdAt -updatedAt",
    )
    .lean()
    .exec();
  if (!publicUser) {
    throw new ApiError(500, "Something went wrong logging in user");
  }
  return res
    .status(200)
    .cookie("refreshToken", combined, refreshTokenOptions)
    .json(
      new ApiResponse(200, { user: publicUser, accessToken, verifyUrl }, "Logged in successfully"),
    );
});
