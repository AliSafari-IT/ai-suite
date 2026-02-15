<div align="center">

# AI Landing

### AI-Powered Landing Page Generator

Describe your business. Get a complete landing page.

</div>

---

## Overview

AI Landing transforms a plain-text business description into a fully designed landing page with a hero section, feature cards, pricing tiers, SEO metadata, and a cohesive color palette. Users preview the result in real time, tweak details, export as raw HTML or a reusable Next.js component, and save pages to a persistent library.

<!-- ![Create Page Screenshot](../../docs/screenshots/ai-landing-create.png) -->

---

## Features

- **Natural Language Input** -- Describe your product in a textarea; AI handles the rest
- **Structured Generation** -- GPT-4o-mini produces hero copy, 3 features, 3 pricing tiers, SEO meta, 5-color palette via structured output (Zod schema)
- **Live Preview** -- Modular renderer displays the generated page instantly
- **Export** -- Download as standalone HTML/CSS or as a Next.js React component
- **Page Library** -- Save, browse, and delete generated pages in Supabase
- **Color Inspector** -- Visualize and fine-tune the generated 5-color palette

---

## Architecture

```mermaid
graph LR
    subgraph "Browser"
        CREATE["/create form"]
        PREVIEW["Live Preview"]
        SAVED["Saved Library"]
    end

    subgraph "Next.js API"
        GEN[POST /api/generate]
        EXP[POST /api/export]
        PAGES[/api/pages]
    end

    subgraph "Supabase"
        LP[(landing_pages)]
    end

    subgraph "OpenAI"
        GPT[GPT-4o-mini<br/>generateObject]
    end

    CREATE --> GEN --> GPT
    GEN --> LP
    GEN --> PREVIEW
    PREVIEW --> EXP
    SAVED --> PAGES --> LP
```

---

## Folder Structure

```
apps/ai-landing/
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout
│   │   ├── page.tsx               # Home page
│   │   ├── create/page.tsx        # Business idea input form
│   │   ├── preview/page.tsx       # Live preview with tabs
│   │   ├── saved/page.tsx         # Saved pages library
│   │   ├── settings/page.tsx      # Generation settings
│   │   └── api/
│   │       ├── generate/route.ts  # AI generation endpoint
│   │       ├── export/route.ts    # HTML/Next.js export
│   │       └── pages/route.ts     # CRUD for saved pages
│   ├── components/
│   │   ├── app-layout.tsx         # Sidebar navigation
│   │   └── landing-page-renderer.tsx  # Modular page renderer
│   ├── middleware.ts              # Security headers, CSRF
│   └── __tests__/
│       └── api.test.ts            # Unit tests
├── vitest.config.ts
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Pages

| Route       | Description                                         |
| ----------- | --------------------------------------------------- |
| `/`         | Home page with CTAs to create or browse             |
| `/create`   | Textarea form for business idea input               |
| `/preview`  | Tabbed preview (Visual, SEO Details, Color Palette) |
| `/saved`    | Library of saved pages with view/delete             |
| `/settings` | Model config, auto-save toggle, pricing toggle      |

---

## API Routes

| Method   | Endpoint          | Rate Limit | Description                              |
| -------- | ----------------- | ---------- | ---------------------------------------- |
| `POST`   | `/api/generate`   | 5/min      | Generate landing page from business idea |
| `POST`   | `/api/export`     | 10/min     | Export as HTML or Next.js component      |
| `GET`    | `/api/pages`      | --         | List all saved pages                     |
| `GET`    | `/api/pages?id=X` | --         | Get a specific saved page                |
| `POST`   | `/api/pages`      | --         | Save a page to library                   |
| `DELETE` | `/api/pages?id=X` | --         | Delete a saved page                      |

---

## Database Schema

```sql
landing_pages (
  id               uuid PRIMARY KEY,
  business_idea    text NOT NULL,
  hero_title       text,
  hero_subtitle    text,
  features         jsonb DEFAULT '[]',
  pricing          jsonb DEFAULT '[]',
  color_palette    text[] DEFAULT '{}',
  seo_title        text,
  seo_description  text,
  html_content     text,           -- Full JSON blob for re-rendering
  user_id          uuid REFERENCES auth.users,
  created_at       timestamptz
)
```

---

## AI Pipeline

### Generation Flow

```
User Input (business idea)
    |
    v
POST /api/generate
    |
    +--> sanitizeInput()       -- Strip HTML/XSS
    +--> checkRateLimit()      -- 5 requests/minute
    +--> generateObject()      -- OpenAI structured output
    |       |
    |       +--> heroTitle, heroSubtitle
    |       +--> features[3] { title, description, icon }
    |       +--> pricing[3] { name, price, features[] }
    |       +--> colorPalette[5] (hex codes)
    |       +--> ctaText, seoTitle, seoDescription, bodyText
    |
    +--> Save to Supabase (landing_pages table)
    +--> Return JSON + page ID
```

### Export Flow

```
Page Data (JSON)
    |
    v
POST /api/export { format: "html" | "nextjs" }
    |
    +--> Generate standalone HTML with inline CSS
    |    OR
    +--> Generate React/Next.js component with Tailwind
    |
    +--> Return { code: "..." }
    +--> Client downloads as .html or .tsx
```

---

## Landing Page Renderer

The `LandingPageRenderer` component accepts structured JSON and renders a complete page with five sections:

1. **Hero** -- Gradient background using palette[0]+[1], title, subtitle, CTA button
2. **Features** -- 3 cards with colored icons on palette[2] background
3. **Pricing** -- 3-tier layout with highlighted middle tier using palette[3]
4. **Body** -- Centered paragraph on light background palette[4]
5. **Footer** -- Dark footer with SEO title

The renderer is fully self-contained and can be embedded, exported, or rendered in an iframe.

---

## Example Workflows

### Generate a Landing Page

```
1. Navigate to /create
2. Enter: "An AI-powered fitness app that creates personalized
   workout plans based on your goals and schedule"
3. Click "Generate Landing Page"
4. View the live preview on /preview
5. Switch to the "Colors" tab to inspect the palette
6. Click "Save" to add to your library
7. Click "HTML" to download as a standalone file
```

---

## Running Locally

```bash
pnpm dev:ai-landing    # http://localhost:3001
```

---

## Deployment

Deploy to **Vercel** with Root Directory set to `apps/ai-landing`.

---

## Environment Variables

| Variable                    | Required | Description               |
| --------------------------- | -------- | ------------------------- |
| `SUPABASE_URL`              | Yes      | Supabase project URL      |
| `SUPABASE_ANON_KEY`         | Yes      | Supabase anonymous key    |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes      | Supabase service role key |
| `OPENAI_API_KEY`            | Yes      | OpenAI API key            |
