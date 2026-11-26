
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Messages are required",
      });
    }

    const contents = messages.slice(-20).map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: String(msg.content).slice(0, 10000) }],
    }));

    
const response = await fetch("/api/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    messages: currentMessages.map(({ role, content }) => ({
      role,
      content,
    })),
  }),
});

    const rawResponse = await response.text();

    console.log("API Status:", response.status);
    console.log("API Response:", rawResponse);

    let result;

    try {
    result = JSON.parse(rawResponse);
    } catch {
    throw new Error(
        "Backend returned an empty or invalid response. Check the API server."
    );
    }

    if (!response.ok) {
    throw new Error(result.error || "AI request failed");
    }

    if (!result.reply) {
    throw new Error("AI returned an empty response.");
    }


    return res.status(200).json({
      reply: response.text,
    });

  } catch (error) {
    console.error("Gemini API error:", error);

    return res.status(500).json({
      error: "Unable to generate response. Please try again.",
    });
  }
}

