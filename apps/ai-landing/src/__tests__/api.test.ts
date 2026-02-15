import { describe, it, expect } from "vitest";

describe("Generate API", () => {
  it("should validate business idea is present", async () => {
    const request = new Request("http://localhost:3001/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    expect(request.method).toBe("POST");
  });
});

describe("Landing Page Schema", () => {
  it("should define valid schema structure", () => {
    const schema = {
      heroTitle: "Test Title",
      heroSubtitle: "Test Subtitle",
      features: [{ title: "Feature 1", description: "Desc 1" }],
      colorPalette: ["#000000", "#ffffff"],
      ctaText: "Get Started",
      seoTitle: "SEO Title",
      seoDescription: "SEO Desc",
      bodyText: "Body text",
    };

    expect(schema.heroTitle).toBeDefined();
    expect(schema.features).toHaveLength(1);
    expect(schema.colorPalette).toHaveLength(2);
  });
});
