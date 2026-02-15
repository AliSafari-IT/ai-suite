"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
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
} from "@repo/ui";
import { Download, Save, Eye, Code, Palette, Loader2 } from "lucide-react";
import AppLayout from "@/components/app-layout";
import { LandingPageRenderer } from "@/components/landing-page-renderer";

export default function PreviewContent() {
  const searchParams = useSearchParams();
  const pageId = searchParams.get("id");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("preview");
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (pageId) {
      fetchPage(pageId);
    } else {
      const stored = sessionStorage.getItem("landing-preview");
      if (stored) {
        setData(JSON.parse(stored));
      }
      setLoading(false);
    }
  }, [pageId]);

  const fetchPage = async (id: string) => {
    try {
      const res = await fetch(`/api/pages?id=${id}`);
      const result = await res.json();
      setData(result.page || result);
    } catch (err) {
      console.error("Failed to load page:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: "html" | "nextjs") => {
    if (!data) return;
    setExporting(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, format }),
      });
      const result = await res.json();
      const blob = new Blob([result.code], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = format === "html" ? "landing-page.html" : "landing-page.tsx";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.id) {
        setSaved(true);
      }
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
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

  if (!data) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-[80vh] text-center">
          <p className="text-muted-foreground">No landing page data found.</p>
          <a href="/create">
            <Button className="mt-4">Create a new page</Button>
          </a>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Preview</h1>
          <div className="flex gap-2">
            {!saved && (
              <Button variant="outline" onClick={handleSave} disabled={saving}>
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save
              </Button>
            )}
            {saved && <Badge variant="secondary">Saved</Badge>}
            <Button variant="outline" onClick={() => handleExport("html")} disabled={exporting}>
              <Download className="mr-2 h-4 w-4" /> HTML
            </Button>
            <Button variant="outline" onClick={() => handleExport("nextjs")} disabled={exporting}>
              <Code className="mr-2 h-4 w-4" /> Next.js
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="preview">
              <Eye className="mr-1 h-4 w-4" /> Preview
            </TabsTrigger>
            <TabsTrigger value="details">
              <Code className="mr-1 h-4 w-4" /> Details
            </TabsTrigger>
            <TabsTrigger value="colors">
              <Palette className="mr-1 h-4 w-4" /> Colors
            </TabsTrigger>
          </TabsList>

          <TabsContent value="preview">
            <LandingPageRenderer data={data} />
          </TabsContent>

          <TabsContent value="details">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">SEO</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">{data.seoTitle}</p>
                  <p className="text-sm text-muted-foreground">{data.seoDescription}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Features</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.features?.map((f: any, i: number) => (
                      <div key={i}>
                        <p className="font-medium">{f.title}</p>
                        <p className="text-sm text-muted-foreground">{f.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="colors">
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-3 flex-wrap">
                  {data.colorPalette?.map((color: string, i: number) => (
                    <div key={i} className="text-center">
                      <div
                        className="w-16 h-16 rounded-lg border shadow-sm mb-1"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs text-muted-foreground">{color}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
