import type { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";
import { ApiError } from "../utils/ApiError.ts";
export const me = asyncHandler(async (req: Request, res: Response) => {
  const { user } = req as any;
  if (!user) {
    throw new ApiError(401, "no user in req");
  }
  return res.status(200).json(new ApiResponse(200, user, "user is here"));
});
