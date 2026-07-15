import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  // CONFIG — set in Vercel environment variables
  const openai = createOpenAI({
    baseURL: process.env.NEXT_PUBLIC_VERCEL_AI_GATEWAY_URL,
    apiKey: process.env.OPENAI_API_KEY,
  });

  const { messages, systemPrompt } = await req.json();

  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: systemPrompt,
    messages,
  });

  return result.toDataStreamResponse();
}
