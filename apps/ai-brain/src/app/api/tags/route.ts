import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@repo/utils";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data: notes, error } = await supabase.from("notes").select("id, title, tags");

    if (error) throw error;

    const tagMap = new Map<string, { count: number; notes: { id: string; title: string }[] }>();

    for (const note of notes || []) {
      for (const tag of note.tags || []) {
        const existing = tagMap.get(tag) || { count: 0, notes: [] };
        existing.count++;
        existing.notes.push({ id: note.id, title: note.title });
        tagMap.set(tag, existing);
      }
    }

    const tags = Array.from(tagMap.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({ tags });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
