import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "@/config/env";
import { swaggerSpec } from "@/config/swagger";
import { errorHandler, notFoundHandler } from "@/middleware/errorHandler";
import authRoutes from "@/routes/authRoutes";
import scanRoutes from "@/routes/scanRoutes";
import publicRoutes from "@/routes/publicRoutes";
import comparisonRoutes from "@/routes/comparisonRoutes";
import adminRoutes from "@/routes/adminRoutes";
import notificationRoutes from "@/routes/notificationRoutes";
import userRoutes from "@/routes/userRoutes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));

  app.get("/health", (_req, res) => res.json({ status: "ok", env: env.NODE_ENV }));

  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use("/api/auth", authRoutes);
  app.use("/api/scans", scanRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/compare", comparisonRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/users", userRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
