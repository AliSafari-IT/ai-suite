import { NextRequest, NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";
import { getSupabaseAdmin, checkRateLimit, sanitizeInput } from "@repo/utils";

const landingPageSchema = z.object({
  heroTitle: z.string(),
  heroSubtitle: z.string(),
  features: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      icon: z.string().optional(),
    })
  ),
  pricing: z
    .array(
      z.object({
        name: z.string(),
        price: z.string(),
        features: z.array(z.string()),
      })
    )
    .optional(),
  colorPalette: z.array(z.string()),
  ctaText: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  bodyText: z.string(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const limit = checkRateLimit(`generate:${ip}`, { windowMs: 60_000, maxRequests: 5 });
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  try {
    const { businessIdea } = await req.json();
    const sanitizedIdea = sanitizeInput(businessIdea || "");

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: landingPageSchema,
      prompt: `Generate a complete landing page for the following business idea. Include compelling copy, features (exactly 3), a pricing section (3 tiers), a color palette (5 hex colors), CTA text, SEO metadata, and body text.

Business idea: ${sanitizedIdea}`,
    });

    const supabase = getSupabaseAdmin();
    const { data: saved } = await supabase
      .from("landing_pages")
      .insert({
        business_idea: businessIdea,
        hero_title: object.heroTitle,
        hero_subtitle: object.heroSubtitle,
        features: object.features,
        color_palette: object.colorPalette,
        seo_title: object.seoTitle,
        seo_description: object.seoDescription,
        html_content: JSON.stringify(object),
      })
      .select()
      .single();

    return NextResponse.json({ ...object, id: saved?.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
