// Example (text):
//   const text = await generateText("Summarize this task list");
//
// Example (validated JSON):
//   import { z } from "zod";
//   const schema = z.object({
//     name: z.string(),
//     tags: z.array(z.string()),
//   });
//   const data = await generateJSON("Generate a chore", schema, { maxRetries: 5 });
import { GoogleGenAI } from "@google/genai";

const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateText(prompt, { model = "gemini-2.0-flash" } = {}) {
  const response = await gemini.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text;
}

function stripCodeFence(text) {
  return text.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "").trim();
}

export async function generateJSON(prompt, schema, { model = "gemini-2.0-flash", maxRetries = 3 } = {}) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const response = await gemini.models.generateContent({
      model,
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });

    const raw = stripCodeFence(response.text);
    const parsed = JSON.parse(raw);
    const result = schema.safeParse(parsed);

    if (result.success) {
      return result.data;
    }

    if (attempt === maxRetries) {
      throw new Error(
        `Schema validation failed after ${maxRetries} attempts: ${result.error.issues.map((i) => i.message).join(", ")}`
      );
    }
  }
}
