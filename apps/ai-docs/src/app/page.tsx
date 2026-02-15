import Link from "next/link";
import { Button } from "@repo/ui";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">AI Docs</h1>
        <p className="mt-4 text-xl text-muted-foreground">
          Upload, search, and chat with your documents using AI
        </p>
      </div>
      <div className="flex gap-4">
        <Link href="/dashboard">
          <Button size="lg">Go to Dashboard</Button>
        </Link>
        <Link href="/chat">
          <Button variant="outline" size="lg">
            Chat with Documents
          </Button>
        </Link>
      </div>
    </div>
  );
}
