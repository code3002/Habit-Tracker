import rateLimit from "express-rate-limit";
import { env } from "../config/env";

const standardResponse = {
  success: false,
  message: "Too many requests, please try again later"
};

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: standardResponse,
  skip: () => env.NODE_ENV === "test" && env.RATE_LIMIT_MAX >= 100
});

export const authRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: standardResponse,
  skipSuccessfulRequests: true,
  skip: () => env.NODE_ENV === "test" && env.AUTH_RATE_LIMIT_MAX >= 20
});
