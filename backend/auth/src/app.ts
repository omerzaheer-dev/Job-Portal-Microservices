import express from "express";
import type { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import cron from "node-cron";
import { cleanupExpiredTokens } from "./jobs/cleanupTokens.ts";
import { fileURLToPath } from "url";
import logger from "./utils/logger.ts";
import helmet from "helmet";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app: Application = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN as string,
    credentials: true,
  })
);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

cron.schedule("0 0 */5 * *", () => {
  cleanupExpiredTokens().catch((err) => console.error("Cron job error:", err));
});
import userRouter from "./routes/user.routes.ts";
app.use("/api/users", userRouter);
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at: %o, reason: %o", promise, reason);
});
export { app };
