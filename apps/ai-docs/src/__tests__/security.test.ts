import { describe, it, expect } from "vitest";
import { sanitizeInput, validateFileType, validateFileSize } from "@repo/utils";

describe("sanitizeInput", () => {
  it("should escape HTML characters", () => {
    expect(sanitizeInput('<script>alert("xss")</script>')).not.toContain("<script>");
    expect(sanitizeInput("<b>bold</b>")).not.toContain("<b>");
  });
});

describe("validateFileType", () => {
  it("should accept allowed extensions", () => {
    expect(validateFileType("test.pdf", ["pdf", "txt", "md"])).toBe(true);
    expect(validateFileType("readme.md", ["pdf", "txt", "md"])).toBe(true);
  });

  it("should reject disallowed extensions", () => {
    expect(validateFileType("test.exe", ["pdf", "txt", "md"])).toBe(false);
    expect(validateFileType("hack.js", ["pdf", "txt"])).toBe(false);
  });
});

describe("validateFileSize", () => {
  it("should validate file size", () => {
    expect(validateFileSize(1024 * 1024, 10)).toBe(true);
    expect(validateFileSize(20 * 1024 * 1024, 10)).toBe(false);
  });
});

describe("Rate Limiting", () => {
  it("should allow requests within limit", async () => {
    const { checkRateLimit } = await import("@repo/utils");
    const result = checkRateLimit("test-key-1", { windowMs: 60000, maxRequests: 5 });
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("should block requests over limit", async () => {
    const { checkRateLimit } = await import("@repo/utils");
    const key = "test-key-block-" + Date.now();
    for (let i = 0; i < 3; i++) {
      checkRateLimit(key, { windowMs: 60000, maxRequests: 3 });
    }
    const result = checkRateLimit(key, { windowMs: 60000, maxRequests: 3 });
    expect(result.allowed).toBe(false);
  });
});
