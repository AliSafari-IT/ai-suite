"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Badge,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Input,
} from "@repo/ui";
import { ArrowLeft, Tag, Brain, Pencil, Save, Trash2, Link2, Loader2 } from "lucide-react";
import AppLayout from "@/components/app-layout";
import { MarkdownEditor } from "@/components/markdown-editor";
import { NoteGraph } from "@/components/note-graph";

export default function NoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [note, setNote] = useState<any>(null);
  const [relatedNotes, setRelatedNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("content");

  useEffect(() => {
    fetchNote();
    fetchRelated();
  }, [params.id]);

  const fetchNote = async () => {
    try {
      const res = await fetch(`/api/notes/${params.id}`);
      const data = await res.json();
      setNote(data.note);
      setEditTitle(data.note?.title || "");
      setEditContent(data.note?.content || "");
    } catch (err) {
      console.error("Failed to load note:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelated = async () => {
    try {
      const res = await fetch(`/api/notes/${params.id}/related`);
      const data = await res.json();
      setRelatedNotes(data.related || []);
    } catch {}
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/notes/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, content: editContent }),
      });
      const data = await res.json();
      setNote(data.note);
      setEditing(false);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/notes/${params.id}`, { method: "DELETE" });
      router.push("/notes");
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  if (!note) {
    return (
      <AppLayout>
        <div className="container mx-auto max-w-3xl py-8 px-4 text-center">
          <p className="text-muted-foreground">Note not found.</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/notes")}>
            Back to Notes
          </Button>
        </div>
      </AppLayout>
    );
  }

  const graphNodes = [
    { id: note.id, title: note.title, tags: note.tags || [] },
    ...relatedNotes.map((r: any) => ({
      id: r.note_id || r.id,
      title: r.title || "Related Note",
      tags: r.tags || [],
    })),
  ];

  const graphLinks = relatedNotes.map((r: any) => ({
    source: note.id,
    target: r.note_id || r.id,
    strength: r.similarity || 0.5,
  }));

  return (
    <AppLayout>
      <div className="container mx-auto max-w-4xl py-8 px-4">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => router.push("/notes")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            {editing ? (
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="text-2xl font-bold"
              />
            ) : (
              <h1 className="text-2xl font-bold">{note.title}</h1>
            )}
          </div>
          <div className="flex gap-2">
            {editing ? (
              <>
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save
                </Button>
                <Button variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Pencil className="mr-2 h-4 w-4" /> Edit
                </Button>
                <Button variant="ghost" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          {note.tags?.map((tag: string) => (
            <Badge key={tag} variant="secondary">
              <Tag className="mr-1 h-3 w-3" /> {tag}
            </Badge>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="summary">AI Summary</TabsTrigger>
            <TabsTrigger value="related">Related ({relatedNotes.length})</TabsTrigger>
            <TabsTrigger value="graph">Graph</TabsTrigger>
          </TabsList>

          <TabsContent value="content">
            {editing ? (
              <MarkdownEditor value={editContent} onChange={setEditContent} />
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap">{note.content}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="summary">
            {note.summary ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Brain className="h-4 w-4" /> AI Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{note.summary}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No AI summary available for this note.
              </div>
            )}
          </TabsContent>

          <TabsContent value="related">
            <div className="space-y-3">
              {relatedNotes.map((rel: any, i: number) => (
                <Card
                  key={i}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => router.push(`/notes/${rel.note_id || rel.id}`)}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Link2 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{rel.title || "Related Note"}</span>
                      </div>
                      {rel.similarity && (
                        <Badge variant="outline">{(rel.similarity * 100).toFixed(0)}% match</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {rel.content?.slice(0, 150)}
                    </p>
                  </CardContent>
                </Card>
              ))}
              {relatedNotes.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No related notes found yet.
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="graph">
            <Card>
              <CardContent className="pt-6">
                <NoteGraph
                  nodes={graphNodes}
                  links={graphLinks}
                  onNodeClick={(id) => {
                    if (id !== note.id) router.push(`/notes/${id}`);
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
