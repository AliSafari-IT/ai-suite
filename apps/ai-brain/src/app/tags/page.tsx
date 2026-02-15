"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, Badge, Skeleton } from "@repo/ui";
import { Tag } from "lucide-react";
import Link from "next/link";
import AppLayout from "@/components/app-layout";

interface TagInfo {
  name: string;
  count: number;
  notes: { id: string; title: string }[];
}

export default function TagsPage() {
  const [tags, setTags] = useState<TagInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      const res = await fetch("/api/tags");
      const data = await res.json();
      setTags(data.tags || []);
    } catch (err) {
      console.error("Failed to fetch tags:", err);
    } finally {
      setLoading(false);
    }
  };

  const selectedTagData = tags.find((t) => t.name === selectedTag);

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Tags</h1>

        {loading ? (
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <Badge
                  key={tag.name}
                  variant={selectedTag === tag.name ? "default" : "secondary"}
                  className="cursor-pointer text-sm py-1.5 px-3"
                  onClick={() => setSelectedTag(selectedTag === tag.name ? null : tag.name)}
                >
                  <Tag className="mr-1 h-3 w-3" />
                  {tag.name} ({tag.count})
                </Badge>
              ))}
              {tags.length === 0 && (
                <div className="text-center py-12 text-muted-foreground w-full">
                  <Tag className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p>No tags yet. Tags are auto-generated when you create notes.</p>
                </div>
              )}
            </div>

            {selectedTagData && (
              <div>
                <h2 className="text-xl font-semibold mb-4">
                  Notes tagged "{selectedTagData.name}"
                </h2>
                <div className="space-y-3">
                  {selectedTagData.notes.map((note) => (
                    <Link key={note.id} href={`/notes/${note.id}`}>
                      <Card className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="pt-4">
                          <p className="font-medium">{note.title}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
