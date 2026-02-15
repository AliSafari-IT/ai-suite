"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarLayout } from "@repo/ui";
import { Brain, FileText, Search, Tag, Settings } from "lucide-react";

const navItems = [
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/search", label: "Search", icon: Search },
  { href: "/tags", label: "Tags", icon: Tag },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const sidebar = (
    <div className="space-y-4">
      <Link href="/" className="flex items-center gap-2 px-2">
        <Brain className="h-6 w-6" />
        <span className="text-lg font-bold">AI Brain</span>
      </Link>
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent ${
                isActive ? "bg-accent font-medium" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return <SidebarLayout sidebar={sidebar}>{children}</SidebarLayout>;
}
