"use client";

import { ArrowRight, Building2 } from "lucide-react";
import Link from "next/link";
import {
  EyebrowPill,
  GlassCard,
  GradientText,
  Button as PuiButton,
} from "performative-ui";

export function HomeFeaturedHeader() {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
      <div className="space-y-3">
        <EyebrowPill>Handpicked Listings</EyebrowPill>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Featured <GradientText>Properties &amp; Rooms</GradientText>
        </h2>
        <p className="text-sm text-muted-foreground max-w-xl">
          Explore verified rental accommodations with attached amenities,
          transparent pricing, and instant booking availability.
        </p>
      </div>

      <PuiButton
        as={Link}
        href="/properties"
        variant="wave"
        className="self-start md:self-auto text-xs"
      >
        Browse All Properties
        <ArrowRight className="h-3.5 w-3.5" />
      </PuiButton>
    </div>
  );
}

export function HomeFeaturedEmpty() {
  return (
    <GlassCard className="!p-12 text-center max-w-xl mx-auto space-y-4 bg-card/90">
      <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
        <Building2 className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <h3 className="font-heading font-semibold text-lg text-foreground">
          Connecting to Property Network...
        </h3>
        <p className="text-xs text-muted-foreground">
          New verified rooms are being synced with the database. You can explore
          all available properties directly.
        </p>
      </div>
      <PuiButton
        as={Link}
        href="/properties"
        variant="glow"
        size="sm"
        sparkle
        className="!rounded-full text-xs"
      >
        Explore All Rooms
      </PuiButton>
    </GlassCard>
  );
}
