
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";

import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import certificationRoutes from "./routes/certification.routes.js";
import swaggerSpec from "./swagger.js";

const app = express();

app.use(helmet());

// Allowed Origins
const allowedOrigins = [
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",").map((v) => v.trim())
    : ["http://localhost:5173"]),

  "http://localhost:5000",
  "https://reimagined-space-chainsaw-wvg75jqvxxqxh5rg6-5000.app.github.dev"
];

// CORS Configuration
app.use(
  cors({
    origin: (origin, callback) => {
      console.log("Incoming Origin:", origin);
      console.log("Allowed Origins:", allowedOrigins);

      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));

// Swagger API Documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// Authentication Routes
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100
  }),
  authRoutes
);

// Certification Routes
app.use("/api/certifications", certificationRoutes);

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "Certification Approval API"
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found."
  });
});

// Error Handler
app.use((err, _req, res, _next) => {
  console.error("Server Error:", err.message);

  if (err?.code === 11000) {
    return res.status(409).json({
      message: "An account with this email already exists."
    });
  }

  if (err?.name === "ValidationError") {
    return res.status(400).json({
      message: err.message
    });
  }

  if (err?.message === "Origin not allowed by CORS") {
    return res.status(403).json({
      message: "Origin not allowed."
    });
  }

  res.status(500).json({
    message: "Internal server error."
  });
});

// Start Server
const port = Number(process.env.PORT) || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log("MongoDB connected");
      console.log(`API listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  });
