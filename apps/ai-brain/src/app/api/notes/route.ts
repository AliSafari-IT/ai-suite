import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, fetchFromPython } from "@repo/utils";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";

export async function POST(req: NextRequest) {
  try {
    const { title, content } = await req.json();

    const { object: aiResult } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: z.object({
        summary: z.string(),
        tags: z.array(z.string()),
      }),
      prompt: `Analyze this note and provide a concise summary and relevant tags (3-5 tags).

Title: ${title}
Content: ${content}`,
    });

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("notes")
      .insert({
        title,
        content,
        summary: aiResult.summary,
        tags: aiResult.tags,
      })
      .select()
      .single();

    if (error) throw error;

    try {
      await fetchFromPython("/api/notes/process", {
        method: "POST",
        body: JSON.stringify({ content, note_id: data.id }),
      });
    } catch {}

    return NextResponse.json({
      id: data.id,
      summary: aiResult.summary,
      tags: aiResult.tags,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ notes: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
