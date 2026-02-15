"use client";

import { useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Switch,
  Separator,
} from "@repo/ui";
import { Save } from "lucide-react";
import AppLayout from "@/components/app-layout";

export default function SettingsPage() {
  const [autoSummarize, setAutoSummarize] = useState(true);
  const [autoTag, setAutoTag] = useState(true);
  const [autoLink, setAutoLink] = useState(true);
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
              <CardTitle>AI Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-Summarize Notes</Label>
                  <p className="text-sm text-muted-foreground">
                    Generate AI summaries when notes are created or updated
                  </p>
                </div>
                <Switch checked={autoSummarize} onCheckedChange={setAutoSummarize} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-Tag Notes</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically generate tags based on note content
                  </p>
                </div>
                <Switch checked={autoTag} onCheckedChange={setAutoTag} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-Link Related Notes</Label>
                  <p className="text-sm text-muted-foreground">
                    Suggest links between semantically similar notes
                  </p>
                </div>
                <Switch checked={autoLink} onCheckedChange={setAutoLink} />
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
