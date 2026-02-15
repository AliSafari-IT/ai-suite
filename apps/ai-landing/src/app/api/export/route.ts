import { NextRequest, NextResponse } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const { format, heroTitle, heroSubtitle, features, colorPalette, ctaText, bodyText } = data;

    const prompt =
      format === "html"
        ? `Generate a complete, beautiful HTML landing page with inline CSS using these details:
Title: ${heroTitle}
Subtitle: ${heroSubtitle}
Features: ${JSON.stringify(features)}
Colors: ${JSON.stringify(colorPalette)}
CTA: ${ctaText}
Body: ${bodyText}
Make it responsive and modern. Return only the HTML code.`
        : `Generate a Next.js React component (TSX) with Tailwind CSS for a landing page:
Title: ${heroTitle}
Subtitle: ${heroSubtitle}
Features: ${JSON.stringify(features)}
Colors: ${JSON.stringify(colorPalette)}
CTA: ${ctaText}
Body: ${bodyText}
Return only the component code.`;

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
    });

    return NextResponse.json({ code: text, format });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
