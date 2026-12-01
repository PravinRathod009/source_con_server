import { getGeminiClient } from "../config/gemini.js";
import { SOURCECONTROL_SYSTEM_PROMPT } from "../config/sourceControlPrompt.js";

/**
 * Converts frontend chat history into Gemini's { role, parts } array (last 10 turns).
 */
function buildConversationContents(history = [], latestMessage) {
  const safeHistory = Array.isArray(history) ? history.slice(-10) : [];

  const contents = safeHistory
    .filter(
      (item) =>
        item &&
        typeof item.text === "string" &&
        item.text.trim().length > 0 &&
        ["user", "bot", "assistant", "model"].includes(item.sender || item.role)
    )
    .map((item) => {
      const sender = item.sender || item.role;
      return {
        role: sender === "user" ? "user" : "model",
        parts: [{ text: item.text.trim().slice(0, 1000) }]
      };
    });

  contents.push({
    role: "user",
    parts: [{ text: latestMessage }]
  });

  return contents;
}

export async function generateSourceControlReply({ message, history = [] }) {
  const { ai, model, provider } = getGeminiClient();
  const contents = buildConversationContents(history, message);

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: SOURCECONTROL_SYSTEM_PROMPT.trim(),
      temperature: 0.4,
      maxOutputTokens: 320
    }
  });

  const reply = response.text?.trim();

  if (!reply) {
    return "Could you rephrase your question about SourceControl? I'm happy to help with Canvas, AI Gateway, or our governance lifecycle.";
  }

  return { reply, model, provider };
}
