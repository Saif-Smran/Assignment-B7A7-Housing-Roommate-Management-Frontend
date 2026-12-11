"use client";

import { Aurora, EyebrowPill, GradientText, StatusDot } from "performative-ui";

export function PropertiesHeroBanner() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-r from-teal-950/5 via-card to-amber-500/5 dark:from-teal-950/45 dark:via-card dark:to-amber-950/15 p-6 sm:p-8 shadow-sm">
      <Aurora
        className="opacity-25 dark:opacity-45"
        blobs={[
          { color: "rgba(15, 118, 110, 0.24)", x: 12, y: 20, size: 42 },
          { color: "rgba(217, 119, 6, 0.14)", x: 75, y: 20, size: 38 },
        ]}
      />
      <div className="relative z-10 space-y-2.5">
        <EyebrowPill icon={<StatusDot />} className="text-xs">
          Verified Accommodations · List, Split &amp; Map View
        </EyebrowPill>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Find Your Ideal <GradientText>Room &amp; Living Space</GradientText>
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
          Browse verified rooms, apartments, and shared flats with transparent
          monthly rents, roommate compatibility scores, and interactive map
          pins.
        </p>
      </div>
    </div>
  );
}
