import { GoogleGenAI } from "@google/genai";

const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateText(prompt, { model = "gemini-2.0-flash" } = {}) {
  const response = await gemini.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text;
}
