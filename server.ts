import express, { Request, Response, NextFunction } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

import { connectDB } from "./server/config/db.js";
import apiRouter from "./server/routes/api.js";
import { UPLOADS_DIR } from "./server/services/cloudinary.js";

async function bootstrap() {
  // Initialize Database
  await connectDB();

  const app = express();
  const PORT = 3000;

  // Global Middlewares
  app.use(express.json({ limit: "120mb" }));
  app.use(express.urlencoded({ extended: true, limit: "120mb" }));

  // Logger Middleware
  app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // Serve locally uploaded files (fallback when Cloudinary keys are not provided)
  app.use("/api/uploads", express.static(UPLOADS_DIR));

  // Mount API Endpoints
  app.use("/api", apiRouter);

  // Health check endpoint
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Setup Vite Dev Server / Static Assets Production Mode
  if (process.env.NODE_ENV !== "production") {
    console.log("🛠️ Starting Vite in development mode as middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("📦 Starting server in production mode serving built static files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Centralized Error Handling Middleware
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("🔥 Centralized Server Error:", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal Server Error",
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 MemoryOS AI Server listening on http://localhost:${PORT}`);
    console.log(`👉 Access preview directly from AI Studio dashboard.`);
  });
}

bootstrap().catch((err) => {
  console.error("❌ Fatal Error during server bootstrap:", err);
});
