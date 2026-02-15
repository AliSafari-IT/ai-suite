import Link from "next/link";
import { Button } from "@repo/ui";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">AI Landing</h1>
        <p className="mt-4 text-xl text-muted-foreground">
          Generate beautiful landing pages with AI in seconds
        </p>
      </div>
      <div className="flex gap-4">
        <Link href="/create">
          <Button size="lg">Create Landing Page</Button>
        </Link>
        <Link href="/saved">
          <Button variant="outline" size="lg">
            View Saved Pages
          </Button>
        </Link>
      </div>
    </div>
  );
}
