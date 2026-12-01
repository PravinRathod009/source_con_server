import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const DEFAULT_TEXT_MODEL = "gemini-4-hydrogen";

/**
 * Normalizes and validates GEMINI_MODEL so display names (with spaces)
 * or audio-only TTS models do not break text chat requests.
 */
export function resolveGeminiModel() {
  const raw = (process.env.GEMINI_MODEL || DEFAULT_TEXT_MODEL).trim();

  // Catch display names like "Gemini 3.8 Flash TTS" or audio-only TTS endpoints
  if (raw.includes(" ") || raw.toLowerCase().includes("tts")) {
    console.warn(
      `[Gemini Config Warning] "${raw}" is not a valid text chat model ID. Falling back to "${DEFAULT_TEXT_MODEL}".`
    );
    return DEFAULT_TEXT_MODEL;
  }

  return raw;
}

let cachedClient = null;
let cachedMode = null;

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY is missing. Add a valid key in server/.env before calling /api/chat."
    );
  }

  // Only enable Vertex AI if explicitly requested in .env
  const useVertexAI =
    process.env.GEMINI_USE_VERTEXAI?.trim().toLowerCase() === "true";

  if (!cachedClient || cachedMode !== useVertexAI) {
    cachedClient = useVertexAI
      ? new GoogleGenAI({ apiKey, vertexai: true })
      : new GoogleGenAI({ apiKey });
    cachedMode = useVertexAI;
  }

  return {
    ai: cachedClient,
    model: resolveGeminiModel(),
    provider: useVertexAI ? "vertex-express" : "gemini-developer-api"
  };
}