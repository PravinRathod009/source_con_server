import { generateSourceControlReply } from "../services/llm.service.js";

/**
 * POST /api/chat
 * Body: { message: string, history?: Array<{ sender: "user"|"bot", text: string }> }
 */
export async function handleChat(req, res) {
  try {
    const { message, history } = req.body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please enter a question before sending."
      });
    }

    const cleanedMessage = message.trim();
    if (cleanedMessage.length > 1000) {
      return res.status(400).json({
        success: false,
        error: "Please keep your message under 1000 characters."
      });
    }

    const { reply, model } = await generateSourceControlReply({
      message: cleanedMessage,
      history
    });

    return res.status(200).json({
      success: true,
      model,
      reply
    });
  } catch (error) {
    const status = error?.status || error?.statusCode;
    console.error("[SourceControl Chat Error]:", {
      status,
      message: error?.message
    });

    if (error?.message?.includes("GEMINI_API_KEY")) {
      return res.status(503).json({
        success: false,
        error: "GEMINI_API_KEY is not configured on the server."
      });
    }

    if (status === 401 || status === 403) {
      return res.status(401).json({
        success: false,
        error:
          "Gemini API authentication failed. Verify your GEMINI_API_KEY and ensure Vertex AI / Generative Language API is enabled."
      });
    }

    if (status === 404) {
      return res.status(400).json({
        success: false,
        error:
          "Configured GEMINI_MODEL was not found. Use gemini-3.5-flash-lite or gemini-3.8-flash in .env."
      });
    }

    if (status === 429) {
      return res.status(429).json({
        success: false,
        error: "Rate limit reached on the AI service. Please wait a few seconds and retry."
      });
    }

    return res.status(500).json({
      success: false,
      error:
        "Unable to generate a response right now. Please try again in a moment or visit sourcecontrol.ai."
    });
  }
}
