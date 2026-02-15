import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@repo/utils";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("documents").delete().eq("id", params.id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = getSupabaseAdmin();
    const { data: document, error } = await supabase
      .from("documents")
      .select("*")
      .eq("id", params.id)
      .single();

    if (error) throw error;

    const { data: chunks } = await supabase
      .from("document_chunks")
      .select("id, content, metadata")
      .eq("document_id", params.id)
      .order("created_at", { ascending: true });

    return NextResponse.json({ document, chunks: chunks || [] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { title } = await req.json();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("documents")
      .update({ title, updated_at: new Date().toISOString() })
      .eq("id", params.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ document: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
