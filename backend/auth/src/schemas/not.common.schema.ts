import { z } from "zod";
import { emailSchema, usernameSchema } from "./common.fields.ts";
export const roleSchema = z
  .enum(["student", "instructor", "admin"])
  .or(z.undefined())
  .default("student")
  .refine((val) => ["student", "instructor", "admin"].includes(val), {
    message: "Role must be one of: student, instructor, or admin",
  });

export const identifierSchema = z
  .union([usernameSchema, emailSchema])
  .refine((val) => usernameSchema.safeParse(val).success || emailSchema.safeParse(val).success, {
    message: "Must be a valid username or email.",
  });
