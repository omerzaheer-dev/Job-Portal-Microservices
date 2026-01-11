import dotenv from "dotenv";
dotenv.config(); // <-- must come first

import { v2 as cloudinary, type UploadApiResponse, type UploadApiErrorResponse } from "cloudinary";
import { promises as fs } from "fs";
import path from "path";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME!,
  api_key: process.env.CLOUD_API_KEY!,
  api_secret: process.env.CLOUD_API_SECRET!,
});
export async function deleteImageByPublicId(
  publicId: string
): Promise<UploadApiResponse | UploadApiErrorResponse> {
  if (!publicId) throw new Error("publicId is required");
  return cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}
export async function uploadOnCloudinary(
  localFilePath: string,
  folder?: string
): Promise<UploadApiResponse | null> {
  try {
    if (!localFilePath) return null;
    const absolutePath = path.resolve(localFilePath);

    const options = folder
      ? { folder, resource_type: "auto" as const }
      : { resource_type: "auto" as const };

    const response = (await cloudinary.uploader.upload(absolutePath, options)) as UploadApiResponse;
    try {
      await fs.unlink(absolutePath);
    } catch (unlinkErr) {
      console.warn("Failed to delete local file after upload:", unlinkErr);
    }

    return response;
  } catch (error) {
    console.error("Error while uploading to Cloudinary:", error);
    return null;
  }
}
