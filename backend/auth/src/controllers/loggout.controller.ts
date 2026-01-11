import type { Request, Response } from "express";
import { User } from "../models/user.model.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";
import { refreshTokenOptions } from "../utils/cookies.ts";
import { hashToken } from "../utils/tokens.ts";
export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
  const incoming = req?.cookies?.refreshToken as string | undefined;
  if (!incoming) {
    return res
      .status(200)
      .clearCookie("refreshToken", refreshTokenOptions)
      .json(new ApiResponse(200, {}, "User is already logged out"));
  }
  const [tokenId, tokenString] = incoming.split(".", 2);
  if (!tokenId || !tokenString) {
    return res
      .status(200)
      .clearCookie("refreshToken", refreshTokenOptions)
      .json(new ApiResponse(200, {}, "User is already logged out"));
  }
  const incomingHash = hashToken(tokenString);
  await User.updateOne(
    { "refreshTokens.tokenHash": incomingHash },
    { $pull: { refreshTokens: { tokenHash: incomingHash } } },
  );
  return res
    .status(200)
    .clearCookie("refreshToken", refreshTokenOptions)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

export default logoutUser;
