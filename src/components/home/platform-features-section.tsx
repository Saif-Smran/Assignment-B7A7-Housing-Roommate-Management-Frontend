"use client";

import { ClipboardList, CreditCard, ShieldCheck, Wrench } from "lucide-react";
import { EyebrowPill, GlassCard, GradientText } from "performative-ui";

const features = [
  {
    icon: ShieldCheck,
    title: "Verified Properties & Rooms",
    description:
      "Browse property and room listings with availability details, Cloudinary photo galleries, amenities, and verified host info.",
    color: "bg-teal-500/12 text-teal-700 dark:text-teal-400",
  },
  {
    icon: CreditCard,
    title: "Secure Stripe Payments",
    description:
      "Manage rent, deposits, and utility payments through server-priced Stripe Checkout with verified session receipts.",
    color: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
  },
  {
    icon: ClipboardList,
    title: "Applications & Viewings",
    description:
      "Submit room applications, schedule property viewings, and track status changes from your role dashboard.",
    color: "bg-sky-500/12 text-sky-700 dark:text-sky-400",
  },
  {
    icon: Wrench,
    title: "Maintenance Tracking",
    description:
      "Report room maintenance issues and follow owner progress updates in real time from submission to resolution.",
    color: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
] as const;

export function PlatformFeaturesSection() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl space-y-3 text-center">
          <EyebrowPill className="mx-auto">Why Choose UrbanMatch</EyebrowPill>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything You Need for a{" "}
            <GradientText>Better Rental Experience</GradientText>
          </h2>
          <p className="text-sm text-muted-foreground">
            Search, apply, pay, and manage housing activities from one connected
            platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description, color }) => (
            <GlassCard
              key={title}
              glowOnHover
              className="flex flex-col gap-3 !p-6 bg-card/80 border-border/70"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-2xl ${color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-base font-bold text-foreground">
                {title}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
