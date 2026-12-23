import * as React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/layout/mode-toggle";

export function SiteFooter({ className }: React.HTMLAttributes<HTMLElement>) {
  return (
    <footer className={cn("border-t border-slate-800 bg-slate-950", className)}>
      <div className="container flex max-w-6xl flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-foreground">GEARNEST LLC</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Smart Cleaning Desk is a product of GEARNEST LLC.
          </p>
          <a
            href="mailto:supportsmartcleaningdesk@gmail.com"
            className="mt-2 inline-block text-sm text-muted-foreground transition hover:text-primary"
          >
            supportsmartcleaningdesk@gmail.com
          </a>
          <p className="mt-3 text-xs text-muted-foreground">
            Facebook: Smart Cleaning Desk
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <Link href="/terms" className="transition hover:text-primary">Terms of Service</Link>
          <Link href="/privacy" className="transition hover:text-primary">Privacy Policy</Link>
          <ModeToggle />
        </div>
      </div>

      <div className="border-t border-slate-800 py-4">
        <div className="container max-w-6xl text-xs text-muted-foreground">
          © {new Date().getFullYear()} GEARNEST LLC. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
