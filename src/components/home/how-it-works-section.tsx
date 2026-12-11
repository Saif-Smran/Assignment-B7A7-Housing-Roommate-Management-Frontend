"use client";

import { Compass, KeyRound } from "lucide-react";
import Link from "next/link";
import {
  EyebrowPill,
  GlassCard,
  GradientText,
  Button as PuiButton,
  StatusDot,
} from "performative-ui";

export function HowItWorksSection() {
  return (
    <section className="py-20 bg-muted/30 border-t border-border/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto mb-16">
          <EyebrowPill icon={<StatusDot />} className="mx-auto">
            Simple 3-Step Process
          </EyebrowPill>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            How <GradientText>UrbanMatch</GradientText> Works
          </h2>
          <p className="text-sm text-muted-foreground">
            Whether you are looking for a cozy bedroom or listing your
            investment property, we make the entire process effortless.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* For Tenants */}
          <GlassCard
            glowOnHover
            className="space-y-6 !p-8 sm:!p-10 bg-card/90 border-teal-500/20"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-teal-700 text-white flex items-center justify-center font-bold shadow-md shadow-teal-700/20">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-xl text-foreground">
                  For Tenants &amp; Roommates
                </h3>
                <p className="text-xs text-muted-foreground">
                  Find, visit, and book in 3 steps
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-background/80 border border-border/60">
                <div className="h-8 w-8 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-400 flex items-center justify-center font-bold text-xs shrink-0">
                  1
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">
                    Discover &amp; Filter Rooms
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Filter listings by city, rent budget, room type, Match %,
                    and interactive map pins.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-background/80 border border-border/60">
                <div className="h-8 w-8 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-400 flex items-center justify-center font-bold text-xs shrink-0">
                  2
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">
                    Schedule Viewing or Apply
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Request property viewings and submit your booking
                    application with expected move-in dates.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-background/80 border border-border/60">
                <div className="h-8 w-8 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-400 flex items-center justify-center font-bold text-xs shrink-0">
                  3
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">
                    Pay with Stripe &amp; Move In
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Once approved by the owner, pay security deposit and rent
                    securely via Stripe Checkout.
                  </p>
                </div>
              </div>
            </div>

            <PuiButton
              as={Link}
              href="/properties"
              variant="glow"
              block
              sparkle
              className="!rounded-2xl text-xs"
            >
              Start Searching Rooms
            </PuiButton>
          </GlassCard>

          {/* For Property Owners */}
          <GlassCard
            glowOnHover
            className="space-y-6 !p-8 sm:!p-10 bg-card/90 border-amber-500/20"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center font-bold shadow-md shadow-amber-600/20">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-xl text-foreground">
                  For Property Owners
                </h3>
                <p className="text-xs text-muted-foreground">
                  List flats, manage rooms &amp; collect payments
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-background/80 border border-border/60">
                <div className="h-8 w-8 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                  1
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">
                    List with Multi-Photo Wizard
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Add property basics, amenities, room configurations, rent
                    amounts, and Cloudinary photos in minutes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-background/80 border border-border/60">
                <div className="h-8 w-8 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                  2
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">
                    Screen &amp; Approve Applicants
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Review tenant profiles, coordinate viewing requests, and
                    approve bookings with atomic capacity tracking.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-background/80 border border-border/60">
                <div className="h-8 w-8 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                  3
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">
                    Automated Rent &amp; Maintenance
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Track earnings via Stripe Checkout, assign rooms, and
                    resolve maintenance tickets smoothly.
                  </p>
                </div>
              </div>
            </div>

            <PuiButton
              as={Link}
              href="/register?role=OWNER"
              variant="shimmer"
              block
              className="!rounded-2xl text-xs"
            >
              Register as Property Owner
            </PuiButton>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
