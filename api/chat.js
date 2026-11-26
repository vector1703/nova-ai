
import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    // Check API key
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing");
    }

    // Initialize Gemini
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Messages are required",
      });
    }

    // Convert chat history into Gemini format
    const contents = messages.slice(-20).map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: String(msg.content || "").slice(0, 10000),
        },
      ],
    }));

    // Call Gemini API
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents,
    });

    const reply = response.text;

    if (!reply) {
      throw new Error("Gemini returned an empty response");
    }

    return res.status(200).json({
      reply,
    });

  } catch (error) {
    console.error("Gemini API error:", error);

    return res.status(500).json({
      error: error.message || "Unable to generate response",
    });
  }
}


