"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, Badge, Input, Skeleton } from "@repo/ui";
import { Plus, FileText, Tag, Loader2 } from "lucide-react";
import Link from "next/link";
import AppLayout from "@/components/app-layout";
import { MarkdownEditor } from "@/components/markdown-editor";

interface Note {
  id: string;
  title: string;
  content: string;
  summary?: string;
  tags: string[];
  created_at: string;
}

export default function NotesPage() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch("/api/notes");
      const data = await res.json();
      setNotes(data.notes || []);
    } catch (err) {
      console.error("Failed to fetch notes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });
      const data = await res.json();
      if (data.id) {
        router.push(`/notes/${data.id}`);
      } else {
        setNotes((prev) => [
          {
            id: data.id || crypto.randomUUID(),
            title: newTitle,
            content: newContent,
            summary: data.summary,
            tags: data.tags || [],
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setNewTitle("");
        setNewContent("");
        setIsCreating(false);
      }
    } catch (err) {
      console.error("Failed to create note:", err);
    } finally {
      setSaving(false);
    }
  };

  if (isCreating) {
    return (
      <AppLayout>
        <div className="container mx-auto max-w-3xl py-8 px-4">
          <h1 className="text-2xl font-bold mb-6">New Note</h1>
          <div className="space-y-4">
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Note title..."
              className="text-lg"
            />
            <MarkdownEditor value={newContent} onChange={setNewContent} />
            <div className="flex gap-2">
              <Button
                onClick={handleCreateNote}
                disabled={saving || !newTitle.trim() || !newContent.trim()}
              >
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="mr-2 h-4 w-4" />
                )}
                Save Note
              </Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Notes</h1>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Note
          </Button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {notes.map((note) => (
              <Link key={note.id} href={`/notes/${note.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{note.title}</CardTitle>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {note.summary || note.content.slice(0, 150)}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 flex-wrap">
                      {note.tags?.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          <Tag className="mr-1 h-3 w-3" /> {tag}
                        </Badge>
                      ))}
                      <span className="text-xs text-muted-foreground ml-auto">
                        {new Date(note.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {notes.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-lg mb-4">No notes yet</p>
                <Button onClick={() => setIsCreating(true)}>
                  <Plus className="mr-2 h-4 w-4" /> Create your first note
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
