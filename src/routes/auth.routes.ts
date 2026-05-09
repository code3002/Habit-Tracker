import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { authRateLimiter } from "../middleware/rateLimit.middleware";
import { validate } from "../middleware/validate.middleware";
import { loginSchema, registerSchema } from "../schemas/auth.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const authRoutes = Router();

/**
 * @openapi
 * /register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: Rahul Bagal }
 *               email: { type: string, example: rahul@example.com }
 *               password: { type: string, example: password123 }
 *     responses:
 *       201:
 *         description: Registered successfully
 */
authRoutes.post("/register", authRateLimiter, validate(registerSchema), asyncHandler(authController.register));

/**
 * @openapi
 * /login:
 *   post:
 *     summary: Authenticate and receive a JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: rahul@example.com }
 *               password: { type: string, example: password123 }
 *     responses:
 *       200:
 *         description: Login successful
 */
authRoutes.post("/login", authRateLimiter, validate(loginSchema), asyncHandler(authController.login));
