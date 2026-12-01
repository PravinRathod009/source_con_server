import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import chatRoutes from "./routes/chat.routes.js";
import leadRoutes from "./routes/lead.routes.js";
import { resolveGeminiModel } from "./config/gemini.js";

const app = express();
const PORT = process.env.PORT || 6000;

// Build allowed CORS origins from ALLOWED_ORIGINS + FRONTEND_URL
const originList = [
  ...(process.env.ALLOWED_ORIGINS || "https://react-assignment-source-control-new.vercel.app/").split(","),
  process.env.FRONTEND_URL || "https://react-assignment-source-control-new.vercel.app/"
]
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || originList.includes("*") || originList.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    }
  })
);

app.use(express.json({ limit: "1mb" }));

// Protect Gemini API quota from abuse
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many messages sent. Please wait a moment and try again."
  }
});

const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many submissions. Please try again shortly."
  }
});

// Health Check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "SourceControl AI Assistant Server",
    model: resolveGeminiModel(),
    endpoints: {
      chat: "POST /api/chat",
      leads: "POST /api/leads"
    }
  });
});

app.use("/api/chat", chatLimiter, chatRoutes);
app.use("/api/leads", leadLimiter, leadRoutes);

// Start local server (Vercel uses default export automatically)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`SourceControl AI server running at http://localhost:${PORT}`);
    console.log(`Active Gemini text model: ${resolveGeminiModel()}`);
  });
}

export default app;
