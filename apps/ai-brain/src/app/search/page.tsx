"use client";

import { useState } from "react";
import { Button, Card, CardContent, Input, Badge } from "@repo/ui";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import AppLayout from "@/components/app-layout";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto max-w-3xl py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Semantic Search</h1>

        <div className="flex gap-2 mb-8">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your notes with natural language..."
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={loading || !query.trim()}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <SearchIcon className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="space-y-4">
          {results.map((result, i) => (
            <Card key={i} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-2">
                  <Link href={`/notes/${result.note_id}`} className="font-medium hover:underline">
                    View Note
                  </Link>
                  <Badge variant="outline">{(result.similarity * 100).toFixed(1)}% match</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{result.content}</p>
              </CardContent>
            </Card>
          ))}
          {searched && !loading && results.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No matching notes found. Try a different query.
            </div>
          )}
          {!searched && (
            <div className="text-center py-12 text-muted-foreground">
              <SearchIcon className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>Search across all your notes using natural language.</p>
              <p className="text-sm mt-1">
                AI-powered semantic search finds relevant content even with different wording.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
