import { NextRequest, NextResponse } from "next/server";
import { fetchFromPython } from "@repo/utils";

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    const results = await fetchFromPython<{ results: any[] }>("/api/notes/search", {
      method: "POST",
      body: JSON.stringify({ query, top_k: 10 }),
    });
    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
