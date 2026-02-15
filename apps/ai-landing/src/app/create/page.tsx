"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, CardTitle, Textarea } from "@repo/ui";
import { Sparkles, Loader2 } from "lucide-react";
import AppLayout from "@/components/app-layout";

export default function CreatePage() {
  const router = useRouter();
  const [idea, setIdea] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!idea.trim()) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessIdea: idea }),
      });
      if (!res.ok) throw new Error("Generation failed");
      const data = await res.json();
      if (data.id) {
        router.push(`/preview?id=${data.id}`);
      } else {
        sessionStorage.setItem("landing-preview", JSON.stringify(data));
        router.push("/preview");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto max-w-3xl py-12 px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-4">Create a Landing Page</h1>
          <p className="text-lg text-muted-foreground">
            Describe your business idea and AI will generate a complete landing page
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Business Idea</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Describe your business, product, or service in detail. Include target audience, key features, and unique selling points..."
              className="min-h-[180px]"
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              onClick={handleGenerate}
              disabled={generating || !idea.trim()}
              size="lg"
              className="w-full"
            >
              {generating ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-5 w-5" />
              )}
              {generating ? "Generating your page..." : "Generate Landing Page"}
            </Button>
          </CardContent>
        </Card>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="font-semibold">Hero Section</p>
              <p className="text-sm text-muted-foreground">Compelling headline & CTA</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="font-semibold">Features</p>
              <p className="text-sm text-muted-foreground">3 key feature cards</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="font-semibold">SEO & Colors</p>
              <p className="text-sm text-muted-foreground">Meta tags & color palette</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
