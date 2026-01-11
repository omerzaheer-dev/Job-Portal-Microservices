import { createLogger, format, transports, Logger } from "winston";

const { combine, timestamp, errors, splat, json, colorize, simple } = format;

const level: string = process.env.NODE_ENV === "production" ? "info" : "debug";

const logger: Logger = createLogger({
  level,
  format: combine(
    timestamp(),
    errors({ stack: true }), // <-- captures stack trace in `error` objects
    splat(),
    json()
  ),
  defaultMeta: { service: "auth-service" },
  transports: [
    new transports.Console({
      format: combine(colorize(), simple()),
    }),
    new transports.File({ filename: "logs/error.log", level: "error" }),
    new transports.File({ filename: "logs/combined.log" }),
  ],
});

export default logger;
