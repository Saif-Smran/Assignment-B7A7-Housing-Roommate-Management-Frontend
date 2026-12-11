"use client";

import {
  Check,
  CheckCircle2,
  Clock,
  Heart,
  Moon,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Users2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  Aurora,
  BeforeAfter,
  EyebrowPill,
  GlassCard,
  GradientText,
  Button as PuiButton,
} from "performative-ui";
import * as React from "react";
import { RoommateQuizDialog } from "@/components/room/roommate-quiz-dialog";
import { Badge } from "@/components/ui/badge";

export function RoommateMatchSection() {
  const [isQuizOpen, setIsQuizOpen] = React.useState(false);

  const matchCriteria = [
    {
      title: "Daily Schedule & Routines",
      desc: "Align with early birds or night owls for optimal quiet hours.",
      icon: Clock,
      color: "text-teal-700 dark:text-teal-400 bg-teal-500/12",
    },
    {
      title: "Cleanliness & House Rules",
      desc: "Specify shared kitchen chores, trash duty, and cleaning routines.",
      icon: Sparkles,
      color: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/12",
    },
    {
      title: "Guest & Social Policy",
      desc: "Agree on weekend visitors, study groups, and quiet hours.",
      icon: Users2,
      color: "text-sky-700 dark:text-sky-400 bg-sky-500/12",
    },
    {
      title: "Verified Student / Work ID",
      desc: "Ensure peace of mind with 100% verified real identity checks.",
      icon: ShieldCheck,
      color: "text-amber-500 bg-amber-500/10",
    },
  ];

  return (
    <>
      <section className="relative overflow-hidden py-20 bg-muted/20 border-t border-border/40">
        <Aurora
          className="opacity-25 dark:opacity-45"
          blobs={[
            { color: "rgba(15, 118, 110, 0.2)", x: 15, y: 20, size: 42 },
            { color: "rgba(217, 119, 6, 0.14)", x: 75, y: 50, size: 42 },
          ]}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Text Column */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <EyebrowPill icon={<Zap className="h-3.5 w-3.5 text-primary" />}>
                Smart Compatibility Scoring
              </EyebrowPill>

              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
                Say Goodbye to Roommate Drama.{" "}
                <GradientText>Match by Lifestyle.</GradientText>
              </h2>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Living together should feel effortless. Take our 30-second
                lifestyle &amp; budget quiz to unlock live Match % scores across
                every property and flat on UrbanMatch.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {matchCriteria.map((item) => {
                  const Icon = item.icon;
                  return (
                    <GlassCard
                      key={item.title}
                      glowOnHover
                      className="flex items-start gap-3 !p-4 !rounded-2xl bg-card/85 border-border/70"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div className="space-y-0.5">
                        <h3 className="text-xs font-bold text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-muted-foreground leading-normal">
                          {item.desc}
                        </p>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <PuiButton
                  type="button"
                  variant="shimmer"
                  sparkle
                  onClick={() => setIsQuizOpen(true)}
                  className="rounded-full text-xs"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Take 30-Second Match Quiz
                </PuiButton>
                <PuiButton
                  as={Link}
                  href="/properties"
                  variant="wave"
                  className="text-xs"
                >
                  <Search className="h-3.5 w-3.5" />
                  Browse Matched Rooms
                </PuiButton>
              </div>
            </div>

            {/* Right Visual Column: Match Preview Card */}
            <div className="lg:col-span-6 flex justify-center">
              <GlassCard
                breathing
                glowOnHover
                className="w-full max-w-md !p-6 sm:!p-8 bg-card/95 border-primary/30 shadow-2xl"
              >
                <div className="flex items-center justify-between pb-6 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-foreground">
                      Compatibility Preview
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className="rounded-full bg-primary/10 text-primary border-primary/30 font-bold text-xs"
                  >
                    94% Match
                  </Badge>
                </div>

                <div className="py-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col items-center text-center space-y-1.5 flex-1">
                      <div className="relative">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-teal-700 to-emerald-600 text-white font-heading font-bold text-lg flex items-center justify-center shadow-lg shadow-teal-700/25">
                          TK
                        </div>
                        <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-500 border-2 border-background flex items-center justify-center text-white">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </div>
                      </div>
                      <p className="text-xs font-bold text-foreground">
                        Tariq K.
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Student · NSU
                      </p>
                    </div>

                    <div className="flex flex-col items-center justify-center space-y-1">
                      <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
                        <Heart className="h-4 w-4 fill-primary text-primary" />
                      </div>
                      <span className="text-[10px] font-bold text-primary">
                        High Sync
                      </span>
                    </div>

                    <div className="flex flex-col items-center text-center space-y-1.5 flex-1">
                      <div className="relative">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 text-white font-heading font-bold text-lg flex items-center justify-center shadow-lg shadow-amber-600/25">
                          RH
                        </div>
                        <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-500 border-2 border-background flex items-center justify-center text-white">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </div>
                      </div>
                      <p className="text-xs font-bold text-foreground">
                        Rafiul H.
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Jr. Developer
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-border/50 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Budget Alignment
                      </span>
                      <span className="font-semibold text-foreground">
                        ৳12,000 - ৳15,000 (Exact Match)
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full w-full" />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-muted-foreground">
                        Sleep Schedule
                      </span>
                      <span className="font-semibold text-foreground flex items-center gap-1">
                        <Moon className="h-3 w-3 text-primary" /> Flexible
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div className="bg-teal-600 h-1.5 rounded-full w-[94%]" />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-muted-foreground">
                        House Habits
                      </span>
                      <span className="font-semibold text-foreground">
                        Tidy · Quiet Study Hours
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div className="bg-amber-500 h-1.5 rounded-full w-[96%]" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-muted/60 p-3 flex items-center gap-2.5 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-muted-foreground text-[11px]">
                    Instant compatibility scoring across sleep, cleanliness,
                    noise, and rent budget.
                  </span>
                </div>
              </GlassCard>
            </div>
          </div>

          {/* Performative UI BeforeAfter Comparison */}
          <BeforeAfter
            brand="UrbanMatch"
            beforeLabel="Traditional Flat Hunting"
            afterLabel="With UrbanMatch"
            before={[
              "Unverified broker listings & surprise commissions",
              "Blindly moving in with incompatible roommates",
              "Manual cash deposits with zero payment receipts",
              "Chasing landlords on phone calls for repairs",
            ]}
            after={[
              "Verified properties with Split-View Leaflet map",
              "30-second Match % compatibility scoring on every listing",
              "Server-priced Stripe Checkout & verified receipts",
              "Tracked maintenance tickets in one dashboard",
            ]}
          />
        </div>
      </section>

      <RoommateQuizDialog
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
      />
    </>
  );
}
