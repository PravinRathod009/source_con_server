# SourceControl AI — Node.js Chatbot Backend

Express + Google Gemini (`@google/genai`) server built to power the SourceControl AI chatbot UI (`POST /api/chat`) and post-first-reply lead capture (`POST /api/leads`).

## Setup (3 Steps)

1. **Install dependencies**
   ```bash
   cd server
   npm install
   ```

2. **Configure `server/.env`**
   ```env
   PORT=5000
   FRONTEND_URL=http://localhost:5173
   ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   - Supports **both** Google AI Studio keys (`AIza...`) and Vertex AI Express Mode keys (`AQ....`) automatically.
   - Always use a valid text model endpoint ID (`gemini-3.5-flash-lite` or `gemini-3.8-flash`) — never a display name with spaces or a TTS audio model.

3. **Run locally**
   ```bash
   npm run dev
   ```

## Connect Your Vite Frontend (`sourcecontrol-web_Claud/.env`)
Add this single line to your frontend `.env` and restart `npm run dev`:
```env
VITE_CHAT_API_URL=http://localhost:5000
```

## Endpoints

### `POST /api/chat`
```json
{
  "message": "How does SourceControl prevent Shadow AI?",
  "history": []
}
```

### `POST /api/leads`
```json
{
  "name": "Alex Rivera",
  "email": "alex@company.com",
  "phone": "+1 555 234 5678",
  "firstQuestion": "How does SourceControl prevent Shadow AI?"
}
```
Leads are stored locally in `server/data/leads.json` (git-ignored) and can optionally be forwarded to any Slack/Zapier/CRM webhook via `LEAD_WEBHOOK_URL`.
