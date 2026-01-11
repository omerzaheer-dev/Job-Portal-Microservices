import type { Request, Response } from "express";
import { User, type IUser, type IRefreshToken } from "../models/user.model.ts";
import { ApiError } from "../utils/ApiError.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";
import { refreshTokenOptions } from "../utils/cookies.ts";
import { generateRefreshToken, hashToken } from "../utils/tokens.ts";

function makeNewTokenDoc(newId: string, newHash: string, userAgent?: string) {
  return {
    tokenId: newId,
    tokenHash: newHash,
    createdAt: new Date(),
    userAgent,
  } as Partial<IRefreshToken>;
}
export const refreshAccessToken = asyncHandler(async (req: Request, res: Response) => {
  const incoming = req?.cookies?.refreshToken as string | undefined;
  if (!incoming) {
    throw new ApiError(401, "No refresh token provided");
  }
  const [tokenId, tokenString] = incoming.split(".", 2);

  if (!tokenId || !tokenString) {
    res.clearCookie("refreshToken", refreshTokenOptions);
    throw new ApiError(401, "Invalid token format");
  }
  const tokenHash = hashToken(tokenString);
  const { tokenId: newId, combined: newCombined, tokenHash: newHash } = generateRefreshToken();
  const userAgent = (req.headers["user-agent"] as string) || undefined;
  const newTokenDoc = makeNewTokenDoc(newId, newHash, userAgent);

  const ThreeDays = 3 * 24 * 60 * 60 * 1000;
  const threshold = new Date(Date.now() - ThreeDays);
  const user: IUser | null = await User.findOne({
    "refreshTokens.tokenId": tokenId,
    "refreshTokens.tokenHash": tokenHash,
    "refreshTokens.createdAt": { $gt: threshold },
    deletedAt: null,
  }).exec();
  if (!user) {
    // handle invalid token
    throw new ApiError(401, "No user");
  }
  await User.updateOne({ _id: user._id }, { $pull: { refreshTokens: { tokenId } } }).exec();
  const updatedUser: IUser | null = await User.findOneAndUpdate(
    { _id: user._id },
    { $push: { refreshTokens: newTokenDoc } },
    { new: true },
  ).exec();

  // const updatedUser: IUser | null = await User.findOneAndUpdate(
  //   {
  //     "refreshTokens.tokenId": tokenId,
  //     "refreshTokens.tokenHash": tokenHash,
  //     "refreshTokens.expiresAt": { $gt: now },
  //     deletedAt: null as unknown as null,
  //   },
  //   {
  //     $pull: { refreshTokens: { tokenId } },
  //     $push: { refreshTokens: newTokenDoc },
  //   },
  //   { new: true },
  // ).exec();

  if (!updatedUser) {
    const maybe = await User.findOne({ "refreshTokens.tokenHash": tokenHash }).exec();
    if (maybe) {
      await User.updateOne({ _id: maybe._id }, { $set: { refreshTokens: [] } }).exec();
    }
    res.clearCookie("refreshToken", refreshTokenOptions);
    throw new ApiError(401, "Invalid or reused refresh token");
  }
  const accessToken = updatedUser.generateAccessToken();
  const publicUser = await User.findById(updatedUser._id)
    .select(
      "-password -refreshTokens -resetPasswordToken -resetPasswordTokenExpiry -emailVerificationToken -emailVerificationTokenExpiry -createdAt -updatedAt",
    )
    .lean()
    .exec();

  if (!publicUser) {
    throw new ApiError(500, "Something went wrong while fetching user data");
  }
  return res
    .status(200)
    .cookie("refreshToken", newCombined, refreshTokenOptions)
    .json(new ApiResponse(200, { user: publicUser, accessToken }, "Token refreshed successfully"));
});
