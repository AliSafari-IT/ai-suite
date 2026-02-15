import { NextRequest, NextResponse } from "next/server";
import { fetchFromPython } from "@repo/utils";
import { getSupabaseAdmin } from "@repo/utils";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabaseAdmin();

    const { data: note } = await supabase
      .from("notes")
      .select("content")
      .eq("id", params.id)
      .single();

    if (!note) {
      return NextResponse.json({ related: [] });
    }

    let related: any[] = [];
    try {
      const result = await fetchFromPython<{ results: any[] }>("/api/notes/search", {
        method: "POST",
        body: JSON.stringify({ query: note.content.slice(0, 500), top_k: 6 }),
      });
      related = (result.results || []).filter((r: any) => (r.note_id || r.id) !== params.id);
    } catch {}

    if (related.length > 0) {
      const noteIds = related.map((r: any) => r.note_id || r.id).filter(Boolean);
      if (noteIds.length > 0) {
        const { data: noteDetails } = await supabase
          .from("notes")
          .select("id, title, tags")
          .in("id", noteIds);

        if (noteDetails) {
          related = related.map((r: any) => {
            const detail = noteDetails.find((n: any) => n.id === (r.note_id || r.id));
            return { ...r, title: detail?.title, tags: detail?.tags };
          });
        }
      }
    }

    return NextResponse.json({ related });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
