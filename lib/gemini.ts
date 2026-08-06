import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

/**
 * Creates a configured Gemini model instance for chat interactions.
 * Uses gemini-2.5-pro for complex reasoning and pedagogical guidance.
 */
export function createChatModel() {
  return new ChatGoogleGenerativeAI({
    model: "gemini-3.1-pro-preview",
    temperature: 0.7,
    maxOutputTokens: 2048,
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  });
}

/**
 * Creates a configured Gemini model instance for vision/image analysis.
 * Used by the Gatekeeper to verify student notebook attempts.
 */
export function createVisionModel() {
  return new ChatGoogleGenerativeAI({
    model: "gemini-3.1-pro-preview",
    temperature: 0.3,
    maxOutputTokens: 512,
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  });
}
