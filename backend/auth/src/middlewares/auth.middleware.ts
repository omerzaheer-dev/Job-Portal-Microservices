import type { Request, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { User, type IUser } from "../models/user.model.ts";
import { ApiError } from "../utils/ApiError.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}
function extractAccessToken(req: Request): string | null {
  const authHeader = req.headers.authorization || (req.headers as any).Authorization;
  if (authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.replace("Bearer ", "").trim();
  }
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
}
export const verifyAccessToken = asyncHandler(
  async (req: AuthenticatedRequest, _, next: NextFunction) => {
    const token = extractAccessToken(req);
    if (!token) {
      throw new ApiError(401, "Access token missing");
    }
    const secret = process.env.ACCESS_TOKEN_SECRET;
    if (!secret) {
      throw new ApiError(500, "Server misconfiguration: missing ACCESS_TOKEN_SECRET");
    }
    let decoded: JwtPayload | null = null;
    try {
      decoded = jwt.verify(token, secret) as JwtPayload;
    } catch (err: any) {
      if (err.name === "TokenExpiredError") {
        throw new ApiError(403, "Access token expired");
      }
      if (err.name === "JsonWebTokenError") {
        throw new ApiError(403, "Invalid access token");
      }
      throw new ApiError(403, "Unauthorized access");
    }
    if (!decoded || typeof decoded !== "object" || !decoded._id) {
      throw new ApiError(401, "Malformed token payload");
    }
    const user = await User.findById(decoded._id)
      .select("-password -refreshTokens -resetPasswordToken -resetPasswordTokenExpiry")
      .lean<IUser>()
      .exec();

    if (!user) {
      throw new ApiError(403, "User not found or token invalid");
    }
    req.user = user;
    next();
  },
);
