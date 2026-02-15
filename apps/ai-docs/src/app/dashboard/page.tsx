"use client";

import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Badge,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Input,
} from "@repo/ui";
import { Upload, FileText, Trash2, Pencil, Eye, Loader2 } from "lucide-react";
import Link from "next/link";
import AppLayout from "@/components/app-layout";
import { DocumentsSkeleton } from "@/components/skeletons";

interface DocumentItem {
  id: string;
  title: string;
  file_type: string;
  created_at: string;
  chunks_count?: number;
}

export default function DashboardPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/documents");
      const data = await res.json();
      setDocuments(data.documents || []);
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    for (const file of acceptedFiles) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        setDocuments((prev) => [
          {
            id: data.id || crypto.randomUUID(),
            title: file.name,
            file_type: file.name.split(".").pop() || "unknown",
            created_at: new Date().toISOString(),
            chunks_count: data.chunks_count || 0,
          },
          ...prev,
        ]);
      } catch (error) {
        console.error("Upload failed:", error);
      }
    }
    setUploading(false);
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await fetch(`/api/documents/${deleteId}`, { method: "DELETE" });
      setDocuments((prev) => prev.filter((d) => d.id !== deleteId));
    } catch (err) {
      console.error("Delete failed:", err);
    }
    setDeleteId(null);
  };

  const handleRename = async () => {
    if (!renameId || !renameTitle.trim()) return;
    try {
      await fetch(`/api/documents/${renameId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: renameTitle }),
      });
      setDocuments((prev) =>
        prev.map((d) => (d.id === renameId ? { ...d, title: renameTitle } : d))
      );
    } catch (err) {
      console.error("Rename failed:", err);
    }
    setRenameId(null);
    setRenameTitle("");
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
      "text/markdown": [".md"],
      "text/csv": [".csv"],
    },
  });

  return (
    <AppLayout>
      <div className="container mx-auto max-w-5xl py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Document Dashboard</h1>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">
                {isDragActive ? "Drop files here" : "Drag & drop files here, or click to browse"}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Supports PDF, DOCX, TXT, Markdown, CSV
              </p>
            </div>
          </CardContent>
        </Card>

        {uploading && (
          <div className="mb-4 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing documents...
          </div>
        )}

        {loading ? (
          <DocumentsSkeleton />
        ) : (
          <div className="grid gap-4">
            {documents.map((doc) => (
              <Card key={doc.id} className="group hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Link
                    href={`/documents/${doc.id}`}
                    className="flex items-center gap-3 flex-1 min-w-0"
                  >
                    <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <div className="min-w-0">
                      <CardTitle className="text-lg truncate">{doc.title}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="secondary">{doc.file_type?.toUpperCase()}</Badge>
                    <Link href={`/documents/${doc.id}`}>
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setRenameId(doc.id);
                        setRenameTitle(doc.title);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(doc.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
              </Card>
            ))}
            {documents.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No documents uploaded yet. Upload your first document above.
              </p>
            )}
          </div>
        )}
      </div>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this document? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!renameId} onOpenChange={() => setRenameId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Document</DialogTitle>
          </DialogHeader>
          <Input
            value={renameTitle}
            onChange={(e) => setRenameTitle(e.target.value)}
            placeholder="New document title"
            onKeyDown={(e) => e.key === "Enter" && handleRename()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameId(null)}>
              Cancel
            </Button>
            <Button onClick={handleRename}>Rename</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
