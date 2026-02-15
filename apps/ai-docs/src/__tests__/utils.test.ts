import { describe, it, expect } from "vitest";

describe("Helpers", () => {
  it("truncateText should work correctly", async () => {
    const { truncateText } = await import("@repo/utils");
    expect(truncateText("hello world", 5)).toBe("hello...");
    expect(truncateText("hi", 10)).toBe("hi");
  });

  it("slugify should produce valid slugs", async () => {
    const { slugify } = await import("@repo/utils");
    expect(slugify("Hello World")).toBe("hello-world");
    expect(slugify("  Test  Slug  ")).toBe("test-slug");
  });

  it("formatDate should format dates", async () => {
    const { formatDate } = await import("@repo/utils");
    const result = formatDate("2024-01-15");
    expect(result).toContain("Jan");
    expect(result).toContain("15");
    expect(result).toContain("2024");
  });
});
