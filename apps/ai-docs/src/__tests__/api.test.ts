import { describe, it, expect, vi } from "vitest";

describe("Upload API", () => {
  it("should reject requests without a file", async () => {
    const { POST } = await import("@/app/api/upload/route");

    const formData = new FormData();
    const request = new Request("http://localhost:3000/api/upload", {
      method: "POST",
      body: formData,
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("No file provided");
  });
});

describe("Documents API", () => {
  it("should return documents list", async () => {
    vi.mock("@repo/utils", () => ({
      getSupabaseAdmin: () => ({
        from: () => ({
          select: () => ({
            order: () => ({
              data: [
                {
                  id: "1",
                  title: "test.pdf",
                  file_type: "pdf",
                  created_at: new Date().toISOString(),
                },
              ],
              error: null,
            }),
          }),
        }),
      }),
    }));

    const { GET } = await import("@/app/api/documents/route");
    const request = new Request("http://localhost:3000/api/documents");
    const response = await GET(request as any);
    const data = await response.json();

    expect(data.documents).toBeDefined();
  });
});
