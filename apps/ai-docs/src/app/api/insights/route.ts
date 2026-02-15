import { NextRequest, NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";
import { getSupabaseAdmin, checkRateLimit } from "@repo/utils";

const insightsSchema = z.object({
  summary: z.string(),
  keyPoints: z.array(z.string()),
  sentiment: z.enum(["positive", "negative", "neutral", "mixed"]),
  sentimentExplanation: z.string(),
  actionItems: z.array(z.string()),
  topics: z.array(z.string()),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const limit = checkRateLimit(`insights:${ip}`, { windowMs: 60_000, maxRequests: 10 });
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  try {
    const { documentId } = await req.json();
    const supabase = getSupabaseAdmin();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("title, content")
      .eq("id", documentId)
      .single();

    if (error || !doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const contentForAnalysis = doc.content?.slice(0, 8000) || "";

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: insightsSchema,
      prompt: `Analyze this document and provide comprehensive insights.

Title: ${doc.title}
Content: ${contentForAnalysis}

Provide:
1. A concise summary (2-3 sentences)
2. Key points (3-5 bullet points)
3. Overall sentiment analysis
4. Actionable items found in the document
5. Main topics/themes`,
    });

    return NextResponse.json(object);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
