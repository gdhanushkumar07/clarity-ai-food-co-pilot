new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import Joi from "joi";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

// Validate required environment variables
const requiredEnvVars = ["GEMINI_API_KEY"];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(
    `❌ Missing required environment variables: ${missingEnvVars.join(", ")}`
  );
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Rate limiting configuration
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests, please try again later",
    retryAfter: "15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(cors());
app.use(express.json({ limit: "10kb" })); // Limit body size to 10kb
app.use(limiter);

// Input validation schema
const analyzeSchema = Joi.object({
  ingredients: Joi.alternatives()
    .try(
      Joi.string().min(1).max(2000),
      Joi.array().items(Joi.string()).min(1).max(100)
    )
    .required()
    .messages({
      "any.required": "Ingredients are required",
      "string.empty": "Ingredients cannot be empty",
      "string.max": "Ingredients too long (max 2000 characters)",
      "array.max": "Too many ingredients (max 100)",
    }),
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `
- Start with a clear bottom-line summary
- Explain what actually matters in simple human language
- Be honest about uncertainty or mixed evidence
- Focus on frequency and context, not "good vs bad"

Output format:
1. Bottom-line summary
2. What actually matters
3. What's uncertain
4. When this might matter more

Tone: Calm, human, non-judgmental.
`;

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    backend: "running",
    timestamp: new Date().toISOString(),
  });
});

// Analyze endpoint with improved error handling
app.post("/analyze", async (req, res) => {
  try {
    // Input validation
    const { error: validationError, value } = analyzeSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (validationError) {
      return res.status(400).json({
        error: "Invalid input",
        details: validationError.details.map((d) => d.message),
      });
    }

    const { ingredients } = value;

    // Convert array to string if needed
    const ingredientsText = Array.isArray(ingredients)
      ? ingredients.join(", ")
      : ingredients;

    // Check for potentially harmful content
    const harmfulPatterns = [
      /<\?xml/gi,
      /<script/gi,
      /javascript:/gi,
      /on\w+=/gi,
    ];

    const isHarmful = harmfulPatterns.some((pattern) =>
      pattern.test(ingredientsText)
    );
    if (isHarmful) {
      return res.status(400).json({ error: "Invalid characters in input" });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
${SYSTEM_PROMPT}

Ingredients:
${ingredientsText}
`;

    // Set a timeout for the AI request
    const timeoutMs = 30000; // 30 seconds
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("AI request timed out")), timeoutMs);
    });

    const generationPromise = model.generateContent(prompt);
    const result = await Promise.race([generationPromise, timeoutPromise]);

    const response = result.response.text();

    res.json({
      result: response,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Analysis Error:", error);

    // Specific error handling
    if (error.message?.includes("timed out")) {
      return res.status(504).json({
        error: "AI analysis timed out. Please try again.",
        code: "TIMEOUT",
      });
    }

    if (error.status === 429 || error.message?.includes("rate limit")) {
      return res.status(429).json({
        error: "API rate limit exceeded. Please try again later.",
        code: "RATE_LIMIT",
      });
    }

    if (error.status === 401 || error.message?.includes("API key")) {
      return res.status(401).json({
        error: "Authentication failed. Please check API configuration.",
        code: "AUTH_ERROR",
      });
    }

    res.status(500).json({
      error: "AI analysis failed. Please try again.",
      code: "INTERNAL_ERROR",
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server with error handling
const server = app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

// Handle server errors
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error("❌ Server error:", error);
  }
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received, shutting down gracefully...");
  server.close(() => {
    console.log("✅ Server closed");
    process.exit(0);
  });
});
console.log("Gemini key loaded:", process.env.GEMINI_API_KEY ? "YES" : "NO");
