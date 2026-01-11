import { z } from "zod";
import { emailSchema, passwordSchema, usernameSchema } from "./common.fields.ts";
import { fileSchema } from "./file.schema.ts";
import { identifierSchema, roleSchema } from "./not.common.schema.ts";

export const registerSchema = z
  .object({
    username: usernameSchema,
    fullName: z
      .string()
      .min(3, { message: "Full name must be at least 3 characters." })
      .max(50, { message: "Full name must not exceed 50 characters." }),

    email: emailSchema,
    role: roleSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    file: fileSchema.optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password and confirm password do not match.",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  identifier: identifierSchema,
  password: passwordSchema,
});
export type LoginInput = z.infer<typeof loginSchema>;
