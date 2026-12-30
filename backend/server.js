import express from "express";
import cors from "cors";
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const app = express();
const port = process.env.PORT || 3000;
app.use(cors({ origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",").map(x => x.trim()) : true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "NEXORA AI API" }));

app.post("/api/chat", async (req, res) => {
  try {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message) return res.status(400).json({ error: "Message is required." });
    if (message.length > 12000) return res.status(413).json({ error: "Message is too long." });
    if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: "Gemini API key is not configured on the server." });

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: message,
      config: { systemInstruction: "You are NEXORA AI, a helpful and safe AI assistant. Reply in the user's language." }
    });
    res.json({ reply: result.text || "দুঃখিত, কোনো উত্তর পাওয়া যায়নি।" });
  } catch (error) {
    console.error("Chat error:", error.message);
    res.status(500).json({ error: "AI response failed. Check server logs and API configuration." });
  }
});

app.listen(port, () => console.log(`NEXORA API listening on ${port}`));
