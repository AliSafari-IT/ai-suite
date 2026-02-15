import Link from "next/link";
import { Button } from "@repo/ui";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">AI Brain</h1>
        <p className="mt-4 text-xl text-muted-foreground">
          Your AI-powered second brain for notes and knowledge management
        </p>
      </div>
      <div className="flex gap-4">
        <Link href="/notes">
          <Button size="lg">Open Notes</Button>
        </Link>
        <Link href="/search">
          <Button variant="outline" size="lg">
            Semantic Search
          </Button>
        </Link>
      </div>
    </div>
  );
}
