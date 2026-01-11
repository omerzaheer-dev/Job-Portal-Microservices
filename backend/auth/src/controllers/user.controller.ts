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
import { deleteImageByPublicId, uploadOnCloudinary } from "../utils/cloudinary.ts";
import type { RegisterInput } from "../schemas/user.schema.ts";
import { extractPublicId } from "cloudinary-build-url";

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
  const { username, email, fullName, role, password, confirmPassword } = req.body as RegisterInput;
  if (
    [email, username, password, confirmPassword, fullName, role].some(
      (f) => !f || String(f).trim() === "",
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }
  if (password !== confirmPassword) {
    throw new ApiError(400, "Password and confirm password do not match");
  }
  if (!["student", "instructor", "admin"].includes(String(role))) {
    throw new ApiError(400, "role can be student, instructor or admin only");
  }
  const normalizedUsername = String(username).toLowerCase();
  const normalizedEmail = String(email).toLowerCase();
  const verifiedUser = await User.findOne({
    $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
    isVerified: true,
  }).exec();
  if (verifiedUser) {
    throw new ApiError(409, "User with email or username already exists");
  }
  let profilePictureLocalPath = "";
  if (
    req.files &&
    (req.files as any).profilePicture &&
    Array.isArray((req.files as any).profilePicture)
  ) {
    profilePictureLocalPath = (req.files as any).profilePicture[0]?.path || "";
  }
  let profilePictureUrl = "";
  if (profilePictureLocalPath) {
    const profilePicture = await uploadOnCloudinary(profilePictureLocalPath, "profiles");
    if (!profilePicture?.secure_url) {
      throw new ApiError(409, "Error uploading image");
    }
    profilePictureUrl = profilePicture.secure_url;
  }
  const removedUnverified = await User.findOneAndDelete(
    {
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
      isVerified: false,
    },
    { projection: { profilePicture: 1, refreshTokens: 1 } },
  ).exec();
  if (removedUnverified) {
    if (removedUnverified?.profilePicture) {
      if (removedUnverified.profilePicture !== "") {
        const publicId = extractPublicId(removedUnverified.profilePicture);
        const deleteCloudinary = await deleteImageByPublicId(publicId);
        if (!deleteCloudinary) {
          throw new ApiError(402, "previous image not deleated");
        }
      }
    }
  }
  const incoming = req.cookies?.refreshToken as string | undefined;
  if (incoming) {
    const [incomingId, incomingTokenString] = incoming.split(".", 2);
    if (incomingId && incomingTokenString) {
      const incomingHash = hashToken(incomingTokenString);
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
        { "refreshTokens.tokenId": incomingId },
        {
          $pull: { refreshTokens: { $or: [{ tokenId: incomingId }, { tokenHash: incomingHash }] } },
        },
      ).catch(() => {});
      res.clearCookie("refreshToken", refreshTokenOptions);
    } else {
      res.clearCookie("refreshToken", refreshTokenOptions);
    }
  }
  const { emailVerificationTokenRaw, emailVerificationToken, emailVerificationTokenExpiry } =
    await generateEmailVerificationToken();
  const verifyUrl = `${
    process.env.NODE_URL
  }/api/users/verify-email?token=${emailVerificationTokenRaw}&email=${encodeURIComponent(email)}`;
  const { tokenId, combined, tokenHash } = generateRefreshToken();
  const user = new User({
    username: normalizedUsername,
    email,
    fullName,
    role,
    password,
    profilePicture: profilePictureUrl || "",
    emailVerificationToken,
    emailVerificationTokenExpiry,
    refreshTokens: [
      {
        tokenId,
        tokenHash,
        createdAt: new Date(),
        userAgent: (req.headers["user-agent"] as string) || undefined,
      },
    ],
  });
  await user.save();
  const accessToken = user.generateAccessToken();
  const publicUser = await User.findById(user._id)
    .select(
      "-password -refreshTokens -resetPasswordToken -resetPasswordTokenExpiry -emailVerificationToken -emailVerificationTokenExpiry -createdAt -updatedAt",
    )
    .lean()
    .exec();
  if (!publicUser) {
    throw new ApiError(500, "Something went wrong while registering user");
  }
  return res
    .status(200)
    .cookie("refreshToken", combined, refreshTokenOptions)
    .json(
      new ApiResponse(
        200,
        { user: publicUser, accessToken, verifyUrl },
        "User registered successfully",
      ),
    );
});
