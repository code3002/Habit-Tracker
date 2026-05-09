import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { globalRateLimiter } from "./middleware/rateLimit.middleware";
import { authRoutes } from "./routes/auth.routes";
import { habitRoutes } from "./routes/habit.routes";

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(globalRateLimiter);

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Habit Tracker API",
      docs: "/docs",
      health: "/health",
      routes: {
        auth: ["POST /register", "POST /login"],
        habits: ["GET /habits", "POST /habits", "GET /habits/:id", "PUT /habits/:id", "DELETE /habits/:id"],
        tracking: ["POST /habits/:id/track", "GET /habits/:id/history"]
      }
    });
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({ success: true, message: "Habit Tracker API is healthy" });
  });

  app.use("/", authRoutes);
  app.use("/habits", habitRoutes);
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
