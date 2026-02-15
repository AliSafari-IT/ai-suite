"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import AppLayout from "@/components/app-layout";
import PreviewContent from "./preview-content";

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <AppLayout>
          <div className="flex items-center justify-center h-[80vh]">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </AppLayout>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
