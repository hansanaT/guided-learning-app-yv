import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages } from "ai";
import {
  SOCRATIC_SYSTEM_PROMPT,
  EFFORT_TRACKING_INSTRUCTIONS,
} from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { messages, sessionId, topic } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return Response.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    // Build the system prompt with topic context and effort tracking instructions
    const systemPrompt = `${SOCRATIC_SYSTEM_PROMPT}

## Current Session Context:
- **Topic**: ${topic || "General Problem Solving"}
- **Session ID**: ${sessionId || "unknown"}
- The student has already verified their notebook attempt, so they've shown genuine effort. Build on that.

${EFFORT_TRACKING_INSTRUCTIONS}`;

    // Convert UIMessages to model messages for the AI SDK
    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: google("gemini-2.5-pro"),
      system: systemPrompt,
      messages: modelMessages,
      temperature: 0.7,
      maxTokens: 1500,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    return Response.json(
      { error: "Failed to process chat request" },
      { status: 500 }
    );
  }
}
