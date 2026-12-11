"use client";

import Link from "next/link";
import { LogoMarquee, type MarqueeItem } from "performative-ui";

const CORRIDORS = [
  { label: "Dhanmondi", query: "Dhanmondi", serif: true },
  { label: "Gulshan", query: "Gulshan", serif: false },
  { label: "Banani", query: "Banani", serif: true },
  { label: "Uttara", query: "Uttara", serif: false },
  { label: "Bashundhara R/A", query: "Bashundhara", serif: true },
  { label: "Mirpur", query: "Mirpur", serif: false },
  { label: "Chattogram", query: "Chattogram", serif: true },
  { label: "Sylhet", query: "Sylhet", serif: false },
  { label: "NSU · IUB Hub", query: "Bashundhara", serif: false },
  { label: "DU · BUET Zone", query: "Dhanmondi", serif: true },
];

const marqueeItems: MarqueeItem[] = CORRIDORS.map((item) => ({
  kind: "node",
  key: item.label,
  node: (
    <Link
      href={`/properties?q=${encodeURIComponent(item.query)}`}
      className={
        item.serif
          ? "pui-marquee__text pui-marquee__text--serif pui-marquee__text--italic hover:text-primary transition-colors"
          : "pui-marquee__text hover:text-primary transition-colors"
      }
    >
      {item.label}
    </Link>
  ),
}));

export function NeighborhoodMarquee() {
  return (
    <section
      aria-label="Popular neighborhoods and university corridors"
      className="border-b border-border/50 bg-muted/20 py-7"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Verified Rooms Across Bangladesh&apos;s Top Residential &amp;
          University Corridors
        </p>
        <LogoMarquee
          logos={marqueeItems}
          speed={34}
          gap={48}
          fade
          pauseOnHover
        />
      </div>
    </section>
  );
}
