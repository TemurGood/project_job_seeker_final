import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3-flash-preview",
] as const;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.startsWith("your_")) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export function extractJsonFromText<T>(raw: string): T {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate) as T;
}

export async function generateGeminiJson<T>(params: {
  prompt: string;
  temperature?: number;
}): Promise<T> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add a valid Gemini API key in .env.local or Vercel Environment Variables."
    );
  }

  let lastError: unknown;

  for (const model of GEMINI_FALLBACK_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.prompt,
        config: {
          responseMimeType: "application/json",
          temperature: params.temperature ?? 0.2,
        },
      });

      const text = response.text || "";
      if (!text.trim()) {
        throw new Error(`Model ${model} returned an empty response.`);
      }
      return extractJsonFromText<T>(text);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All Gemini models failed to generate a response.");
}
