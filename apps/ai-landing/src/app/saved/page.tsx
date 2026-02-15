"use client";

import { useState, useEffect } from "react";
import { Button, Card, CardHeader, CardTitle, Skeleton } from "@repo/ui";
import { Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import AppLayout from "@/components/app-layout";

interface SavedPage {
  id: string;
  business_idea: string;
  hero_title: string;
  hero_subtitle: string;
  created_at: string;
  color_palette: string[];
}

export default function SavedPagesPage() {
  const [pages, setPages] = useState<SavedPage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const res = await fetch("/api/pages");
      const data = await res.json();
      setPages(data.pages || []);
    } catch (err) {
      console.error("Failed to fetch pages:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/pages?id=${id}`, { method: "DELETE" });
      setPages((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Saved Landing Pages</h1>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {pages.map((page) => (
              <Card key={page.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg">{page.hero_title || "Untitled"}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1 truncate">
                      {page.business_idea}
                    </p>
                    <div className="flex gap-1 mt-2">
                      {page.color_palette?.slice(0, 5).map((c, i) => (
                        <div
                          key={i}
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(page.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0 ml-4">
                    <Link href={`/preview?id=${page.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="mr-1 h-4 w-4" /> View
                      </Button>
                    </Link>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(page.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
              </Card>
            ))}
            {pages.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg mb-4">No saved pages yet</p>
                <Link href="/create">
                  <Button>Create your first landing page</Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
