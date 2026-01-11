import express from "express";
import { loginSchema, registerSchema } from "../schemas/user.schema.ts";
import { registerUser } from "../controllers/user.controller.ts";
import { loginUser } from "../controllers/login.controller.ts";
import logoutUser from "../controllers/loggout.controller.ts";
import { refreshAccessToken } from "../controllers/refresh.controller.ts";
import { upload } from "../middlewares/multer.middleware.ts";
import { me } from "../controllers/auth.check.controller.ts";
import { validate } from "../middlewares/validate.ts";
import { VerifyUserEmail } from "../controllers/verify.email.controller.ts";
import { verifyAccessToken } from "../middlewares/auth.middleware.ts";

const router = express.Router();

router.post(
  "/register",
  upload.fields([{ name: "profilePicture", maxCount: 1 }]),
  validate(registerSchema),
  registerUser
);
router.post("/refresh", refreshAccessToken);
router.post("/login", validate(loginSchema), loginUser);
router.post("/logout", logoutUser);
router.get("/verify-email", VerifyUserEmail);
router.post("/me", verifyAccessToken, me);

export default router;
