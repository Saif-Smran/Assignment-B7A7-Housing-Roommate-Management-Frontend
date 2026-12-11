"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { StickyBanner } from "performative-ui";

export function AnnouncementBanner() {
  return (
    <StickyBanner
      trailing={
        <Link
          href="/properties"
          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline underline-offset-2"
        >
          <span>Explore rooms</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      }
    >
      AI Roommate Match Quiz &amp; Split-View Map Search now live across
      Bangladesh
    </StickyBanner>
  );
}
