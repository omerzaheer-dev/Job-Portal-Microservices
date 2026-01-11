import { z } from "zod";
export const emailSchema = z.string().min(2, { message: "Email must be at least 2 characters." });
export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters." })
  .max(40, { message: "Password must be no more than 40 characters." });

export const usernameSchema = z
  .string()
  .min(3, { message: "Username must be at least 3 characters." })
  .max(30, { message: "Username must not exceed 30 characters." })
  .regex(/^[a-zA-Z0-9_]+$/, {
    message: "Username can only contain letters, numbers, and underscores.",
  });
