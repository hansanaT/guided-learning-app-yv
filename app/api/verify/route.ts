import { NextRequest } from "next/server";
import { HumanMessage } from "@langchain/core/messages";
import { createVisionModel } from "@/lib/gemini";
import { VERIFICATION_PROMPT } from "@/lib/prompts";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image") as File | null;
    const sessionId = formData.get("sessionId") as string | null;

    if (!imageFile) {
      return Response.json(
        {
          isGenuineAttempt: false,
          feedbackMessage: "No image was provided. Please upload a photo of your notebook.",
        },
        { status: 400 }
      );
    }

    if (!sessionId) {
      return Response.json(
        {
          isGenuineAttempt: false,
          feedbackMessage: "Session ID is required.",
        },
        { status: 400 }
      );
    }

    // Convert file to base64
    const arrayBuffer = await imageFile.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const mimeType = imageFile.type || "image/jpeg";

    // Create vision model and analyze
    const visionModel = createVisionModel();

    const message = new HumanMessage({
      content: [
        {
          type: "text",
          text: `${VERIFICATION_PROMPT}

Respond ONLY with valid JSON in this exact format:
{
  "isGenuineAttempt": true or false,
  "feedbackMessage": "A brief, encouraging message about what you observed"
}`,
        },
        {
          type: "image_url",
          image_url: {
            url: `data:${mimeType};base64,${base64}`,
          },
        },
      ],
    });

    const response = await visionModel.invoke([message]);

    // Safely extract text from the response content
    let responseText: string;
    if (typeof response.content === "string") {
      responseText = response.content;
    } else if (Array.isArray(response.content) && response.content.length > 0) {
      // LangChain content parts can be { type: "text", text: "..." }
      const firstPart = response.content[0];
      if (typeof firstPart === "string") {
        responseText = firstPart;
      } else if (firstPart && typeof firstPart === "object" && "text" in firstPart) {
        responseText = (firstPart as { text: string }).text;
      } else {
        console.error("Unexpected content part format:", JSON.stringify(firstPart));
        responseText = JSON.stringify(firstPart);
      }
    } else {
      console.error("Unexpected response.content format:", JSON.stringify(response.content));
      responseText = "";
    }

    // Parse the JSON from the response
    let result: { isGenuineAttempt: boolean; feedbackMessage: string };

    try {
      // Try to extract JSON from the response (handle potential markdown wrapping)
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch {
      // Fallback: if we can't parse, err on the side of accepting
      result = {
        isGenuineAttempt: true,
        feedbackMessage:
          "We detected some work in your image. Great job starting!",
      };
    }

    // TODO: Store verification result in database via Prisma
    // await prisma.attemptVerification.create({ ... })

    return Response.json(result);
  } catch (error) {
    console.error("Verification error:", error);
    return Response.json(
      {
        isGenuineAttempt: false,
        feedbackMessage:
          "An error occurred during verification. Please try again.",
      },
      { status: 500 }
    );
  }
}
