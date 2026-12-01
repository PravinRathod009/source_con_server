import { saveLead, validateLeadPayload } from "../services/lead.service.js";

/**
 * POST /api/leads
 * Body: { name: string, email: string, phone: string, firstQuestion?: string, source?: string }
 */
export async function handleCreateLead(req, res) {
  try {
    const result = validateLeadPayload(req.body);

    if (!result.valid) {
      return res.status(400).json({
        success: false,
        error: result.errors.join(" ")
      });
    }

    const saved = await saveLead(result.lead);

    return res.status(201).json({
      success: true,
      message: "Lead details captured successfully.",
      data: {
        id: saved.id,
        submittedAt: saved.submittedAt
      }
    });
  } catch (error) {
    console.error("[SourceControl Lead Error]:", error?.message);
    return res.status(500).json({
      success: false,
      error: "Could not save your details right now. Please try again."
    });
  }
}
