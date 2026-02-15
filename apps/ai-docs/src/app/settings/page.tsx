"use client";

import { useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Switch,
  Separator,
} from "@repo/ui";
import { Save } from "lucide-react";
import AppLayout from "@/components/app-layout";

export default function SettingsPage() {
  const [pythonUrl, setPythonUrl] = useState("http://localhost:8000");
  const [chunkSize, setChunkSize] = useState("500");
  const [chunkOverlap, setChunkOverlap] = useState("50");
  const [autoSummarize, setAutoSummarize] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <AppLayout>
      <div className="container mx-auto max-w-2xl py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Service Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="python-url">Python Service URL</Label>
                <Input
                  id="python-url"
                  value={pythonUrl}
                  onChange={(e) => setPythonUrl(e.target.value)}
                  placeholder="http://localhost:8000"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Document Processing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="chunk-size">Chunk Size (tokens)</Label>
                <Input
                  id="chunk-size"
                  type="number"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="chunk-overlap">Chunk Overlap (tokens)</Label>
                <Input
                  id="chunk-overlap"
                  type="number"
                  value={chunkOverlap}
                  onChange={(e) => setChunkOverlap(e.target.value)}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-Summarize on Upload</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically generate AI summaries when documents are uploaded
                  </p>
                </div>
                <Switch checked={autoSummarize} onCheckedChange={setAutoSummarize} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI Model</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Chat Model</Label>
                <p className="text-sm text-muted-foreground">gpt-4o-mini</p>
              </div>
              <div className="space-y-2">
                <Label>Embedding Model</Label>
                <p className="text-sm text-muted-foreground">text-embedding-3-small</p>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSave} className="w-full">
            <Save className="mr-2 h-4 w-4" />
            {saved ? "Saved!" : "Save Settings"}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
