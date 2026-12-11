"use client";

import { ArrowUpRight, Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { EyebrowPill, GlassCard, GradientText } from "performative-ui";

const locations = [
  {
    name: "Dhanmondi",
    query: "Dhanmondi",
    city: "Dhaka",
    description: "Universities, cafes & lakeside living",
    roomsCount: "Verified Listings",
    startingPrice: "৳11,500/mo",
    tag: "Student & Tech Hub",
  },
  {
    name: "Gulshan",
    query: "Gulshan",
    city: "Dhaka",
    description: "Corporate executives & premium suites",
    roomsCount: "Verified Listings",
    startingPrice: "৳22,000/mo",
    tag: "Executive Living",
  },
  {
    name: "Banani",
    query: "Banani",
    city: "Dhaka",
    description: "Vibrant dining, startups & shared flats",
    roomsCount: "Verified Listings",
    startingPrice: "৳18,000/mo",
    tag: "Central Lifestyle",
  },
  {
    name: "Uttara",
    query: "Uttara",
    city: "Dhaka",
    description: "Quiet sectors with direct metro connectivity",
    roomsCount: "Verified Listings",
    startingPrice: "৳9,500/mo",
    tag: "Metro Connected",
  },
  {
    name: "Bashundhara R/A",
    query: "Bashundhara",
    city: "Dhaka",
    description: "Gated community beside NSU & IUB",
    roomsCount: "Verified Listings",
    startingPrice: "৳12,000/mo",
    tag: "Gated Community",
  },
  {
    name: "Mirpur",
    query: "Mirpur",
    city: "Dhaka",
    description: "Affordable master bedrooms & transit access",
    roomsCount: "Verified Listings",
    startingPrice: "৳7,500/mo",
    tag: "Best Value",
  },
];

export function TopLocationsSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div className="space-y-3">
            <EyebrowPill icon={<MapPin className="h-3.5 w-3.5 text-primary" />}>
              Prime Neighborhoods
            </EyebrowPill>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Explore Popular <GradientText>Neighborhoods</GradientText>
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl">
              From university student sectors to prime diplomatic zones, find
              verified apartments and shared flats in your ideal neighborhood.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations.map((loc) => (
            <Link
              key={loc.name}
              href={`/properties?city=${encodeURIComponent(loc.city)}&q=${encodeURIComponent(loc.query)}`}
              className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[22px]"
            >
              <GlassCard
                glowOnHover
                className="h-full !p-6 flex flex-col justify-between bg-card/90 border-border/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-bold text-muted-foreground border border-border/60">
                      {loc.tag}
                    </span>
                    <h3 className="font-heading text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {loc.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {loc.description}
                    </p>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-muted border border-border/60 text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-sm">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4 text-xs">
                  <span className="font-medium text-muted-foreground flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-primary" />
                    {loc.roomsCount}
                  </span>
                  <span className="font-bold text-foreground">
                    From {loc.startingPrice}
                  </span>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
