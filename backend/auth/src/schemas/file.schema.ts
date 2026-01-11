import { z } from "zod";

const MAX_FILE_SIZE = 6 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export const fileSchema = z.object({
  originalname: z.string(),
  mimetype: z
    .string()
    .refine((m) => ALLOWED_MIME_TYPES.includes(m as (typeof ALLOWED_MIME_TYPES)[number]), {
      message: "Invalid image type. Allowed: jpeg, png, webp, gif.",
    }),
  size: z.number().max(MAX_FILE_SIZE, { message: "Max file size is 2MB." }),
});
