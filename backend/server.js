import "dotenv/config";
import http from "node:http";
import path from "node:path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { UPLOAD_ROOT } from "./src/config/paths.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import { requireAuth, requireRole } from "./src/middleware/authMiddleware.js";
import { initChatSocket } from "./src/socket/chatSocket.js";
import authRoutes from "./src/routes/authRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import recipeRoutes from "./src/routes/recipeRoutes.js";
import categoryRoutes from "./src/routes/categoryRoutes.js";
import communityRoutes from "./src/routes/communityRoutes.js";
import experienceRoutes from "./src/routes/experienceRoutes.js";
import moderationRoutes from "./src/routes/moderationRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use(logger);
app.use(
  "/uploads/avatars",
  express.static(path.join(UPLOAD_ROOT, "avatars"), { maxAge: "7d" }),
);
app.use(
  "/uploads/recipes",
  express.static(path.join(UPLOAD_ROOT, "recipes"), { maxAge: "7d" }),
);
app.use(
  "/uploads/community",
  express.static(path.join(UPLOAD_ROOT, "community"), { maxAge: "7d" }),
);
app.use(
  "/uploads/experiences",
  express.static(path.join(UPLOAD_ROOT, "experiences"), { maxAge: "7d" }),
);

app.get("/", (req, res) => {
  res.send("CookConnect backend is running");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", requireAuth, profileRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/recipes", requireAuth, recipeRoutes);
app.use("/api/community", requireAuth, communityRoutes);
app.use("/api/experiences", requireAuth, experienceRoutes);
app.use("/api/moderation", requireAuth, moderationRoutes);
app.use("/api/admin", requireAuth, requireRole("admin"), adminRoutes);

app.get("/api/about", (req, res) => {
  res.json({
    project: "CookConnect",
    version: "v1.0.0",
  });
});

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    const httpServer = http.createServer(app);
    initChatSocket(httpServer);
    httpServer.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server", error.message);
  }
}
start();
