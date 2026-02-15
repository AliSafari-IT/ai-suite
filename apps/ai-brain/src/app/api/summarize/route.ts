import { NextRequest, NextResponse } from "next/server";
import { fetchFromPython } from "@repo/utils";

export async function POST(req: NextRequest) {
  try {
    const { content } = await req.json();
    const result = await fetchFromPython<{ summary: string }>("/api/notes/summarize", {
      method: "POST",
      body: JSON.stringify({ content }),
    });
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
