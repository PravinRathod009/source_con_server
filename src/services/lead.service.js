import fs from "fs/promises";
import path from "path";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,18}$/;

export function validateLeadPayload(body = {}) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const firstQuestion =
    typeof body.firstQuestion === "string"
      ? body.firstQuestion.trim().slice(0, 500)
      : "";

  const errors = [];
  if (name.length < 2) errors.push("Valid name is required.");
  if (!EMAIL_REGEX.test(email)) errors.push("Valid email is required.");
  const digits = phone.replace(/\D/g, "");
  if (!PHONE_REGEX.test(phone) || digits.length < 7) {
    errors.push("Valid phone number is required.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    lead: {
      id: `lead_${Date.now()}`,
      name,
      email,
      phone,
      firstQuestion,
      source: typeof body.source === "string" ? body.source : "sourcecontrol-chatbot",
      submittedAt: body.submittedAt || new Date().toISOString()
    }
  };
}

/**
 * Persists leads locally to server/data/leads.json when running locally,
 * logs cleanly in serverless environments (Vercel), and optionally forwards
 * to LEAD_WEBHOOK_URL (Slack / Zapier / CRM / Google Sheets webhook).
 */
export async function saveLead(lead) {
  console.log("[SourceControl Lead Captured]", JSON.stringify(lead));

  // 1. Optional webhook forwarding for production / Vercel
  const webhookUrl = process.env.LEAD_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead)
      });
    } catch (err) {
      console.error("[Lead Webhook Error]:", err.message);
    }
  }

  // 2. Local JSON storage (skipped on Vercel read-only filesystem)
  if (!process.env.VERCEL) {
    try {
      const dataDir = path.resolve(process.cwd(), "data");
      const filePath = path.join(dataDir, "leads.json");
      await fs.mkdir(dataDir, { recursive: true });

      let existing = [];
      try {
        const content = await fs.readFile(filePath, "utf-8");
        existing = JSON.parse(content);
        if (!Array.isArray(existing)) existing = [];
      } catch {
        existing = [];
      }

      existing.push(lead);
      await fs.writeFile(filePath, JSON.stringify(existing, null, 2), "utf-8");
    } catch (err) {
      console.warn("[Lead Local Storage Skipped]:", err.message);
    }
  }

  return lead;
}
