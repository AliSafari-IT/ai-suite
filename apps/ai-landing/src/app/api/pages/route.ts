import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@repo/utils";

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const id = req.nextUrl.searchParams.get("id");

    if (id) {
      const { data: page, error } = await supabase
        .from("landing_pages")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      let pageData = page;
      if (page.html_content) {
        try {
          const parsed = JSON.parse(page.html_content);
          pageData = { ...page, ...parsed };
        } catch {}
      }

      return NextResponse.json({ page: pageData });
    }

    const { data, error } = await supabase
      .from("landing_pages")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ pages: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("landing_pages")
      .insert({
        business_idea: body.businessIdea || body.heroTitle || "",
        hero_title: body.heroTitle,
        hero_subtitle: body.heroSubtitle,
        features: body.features,
        color_palette: body.colorPalette,
        seo_title: body.seoTitle,
        seo_description: body.seoDescription,
        html_content: JSON.stringify(body),
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ id: data.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("landing_pages").delete().eq("id", id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
