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
  const [model, _setModel] = useState("gpt-4o-mini");
  const [autoSave, setAutoSave] = useState(true);
  const [incluePricing, setIncludePricing] = useState(true);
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
              <CardTitle>Generation Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>AI Model</Label>
                <p className="text-sm text-muted-foreground">{model}</p>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-Save Generated Pages</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically save generated pages to your collection
                  </p>
                </div>
                <Switch checked={autoSave} onCheckedChange={setAutoSave} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Include Pricing Section</Label>
                  <p className="text-sm text-muted-foreground">
                    Generate a pricing section with the landing page
                  </p>
                </div>
                <Switch checked={incluePricing} onCheckedChange={setIncludePricing} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export Defaults</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Default Export Format</Label>
                <p className="text-sm text-muted-foreground">HTML with inline CSS</p>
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
