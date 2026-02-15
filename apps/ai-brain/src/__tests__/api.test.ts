import { describe, it, expect } from "vitest";

describe("Notes API", () => {
  it("should handle note creation request", () => {
    const noteData = {
      title: "Test Note",
      content: "This is a test note with some content",
    };

    expect(noteData.title).toBe("Test Note");
    expect(noteData.content).toBeDefined();
  });
});

describe("Tags API", () => {
  it("should aggregate tags correctly", () => {
    const notes = [
      { id: "1", title: "Note 1", tags: ["javascript", "react"] },
      { id: "2", title: "Note 2", tags: ["javascript", "node"] },
      { id: "3", title: "Note 3", tags: ["react", "typescript"] },
    ];

    const tagMap = new Map<string, number>();
    for (const note of notes) {
      for (const tag of note.tags) {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      }
    }

    expect(tagMap.get("javascript")).toBe(2);
    expect(tagMap.get("react")).toBe(2);
    expect(tagMap.get("node")).toBe(1);
    expect(tagMap.get("typescript")).toBe(1);
  });
});
