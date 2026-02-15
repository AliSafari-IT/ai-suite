import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@repo/utils";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const pythonFormData = new FormData();
    pythonFormData.append("file", file);

    const processResult = await fetch(
      `${process.env.PYTHON_SERVICE_URL || "http://localhost:8000"}/api/documents/process`,
      { method: "POST", body: pythonFormData }
    );
    const processed = await processResult.json();

    const supabase = getSupabaseAdmin();
    const { data: doc, error: docError } = await supabase
      .from("documents")
      .insert({
        title: file.name,
        file_type: file.name.split(".").pop(),
        content: processed.chunks?.map((c: any) => c.content).join("\n") || "",
      })
      .select()
      .single();

    if (docError) throw docError;

    if (processed.chunks) {
      const chunks = processed.chunks.map((chunk: any) => ({
        document_id: doc.id,
        content: chunk.content,
        embedding: chunk.embedding,
        metadata: chunk.metadata,
      }));
      await supabase.from("document_chunks").insert(chunks);
    }

    return NextResponse.json({
      id: doc.id,
      title: file.name,
      chunks_count: processed.chunks_count,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
