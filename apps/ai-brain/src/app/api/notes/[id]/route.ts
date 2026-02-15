import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@repo/utils";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabaseAdmin();
    const { data: note, error } = await supabase
      .from("notes")
      .select("*")
      .eq("id", params.id)
      .single();

    if (error) throw error;
    return NextResponse.json({ note });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { title, content } = await req.json();
    const supabase = getSupabaseAdmin();

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (title) updates.title = title;
    if (content) {
      updates.content = content;

      const { object } = await generateObject({
        model: openai("gpt-4o-mini"),
        schema: z.object({
          summary: z.string(),
          tags: z.array(z.string()),
        }),
        prompt: `Analyze this note and provide a concise summary and relevant tags (3-5 tags).\n\nTitle: ${title}\nContent: ${content}`,
      });
      updates.summary = object.summary;
      updates.tags = object.tags;
    }

    const { data, error } = await supabase
      .from("notes")
      .update(updates)
      .eq("id", params.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ note: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("notes").delete().eq("id", params.id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
