import { NextRequest } from "next/server";
import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import { fetchFromPython } from "@repo/utils";

export async function POST(req: NextRequest) {
  const { messages } = await req.json();
  const lastMessage = messages[messages.length - 1];

  let context = "";
  try {
    const searchResult = await fetchFromPython<{ results: any[] }>("/api/documents/query", {
      method: "POST",
      body: JSON.stringify({ query: lastMessage.content, top_k: 5 }),
    });
    context = searchResult.results?.map((r: any) => r.content).join("\n\n---\n\n") || "";
  } catch {
    context = "";
  }

  const systemPrompt = context
    ? `You are a helpful document assistant. Answer based on the following context from the user's documents:\n\n${context}\n\nIf the answer is not in the context, say so.`
    : "You are a helpful document assistant. No documents have been uploaded yet. Let the user know they should upload documents first.";

  const result = await streamText({
    model: openai("gpt-4o-mini"),
    system: systemPrompt,
    messages,
  });

  return result.toDataStreamResponse();
}
