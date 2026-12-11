"use client";

import { GlassCard, GradientText, StatCounter } from "performative-ui";

const formatInteger = (value: number) =>
  Math.round(value).toLocaleString("en-US");

const formatDecimal = (value: number) => value.toFixed(1);

export function HomeStatsSection({ totalListed }: { totalListed?: number }) {
  const verifiedCount =
    typeof totalListed === "number" && totalListed > 0 ? totalListed : 500;

  return (
    <section className="py-16 md:py-20 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <GlassCard
            glowOnHover
            className="text-center space-y-2 !p-6 bg-card/90 border-border/70"
          >
            <div className="font-heading text-4xl sm:text-5xl font-extrabold">
              <GradientText>
                <StatCounter target={verifiedCount} format={formatInteger} />+
              </GradientText>
            </div>
            <h3 className="text-sm font-bold text-foreground">
              Verified Listings
            </h3>
            <p className="text-xs text-muted-foreground">
              Inspected apartments and rooms
            </p>
          </GlassCard>

          <GlassCard
            glowOnHover
            className="text-center space-y-2 !p-6 bg-card/90 border-border/70"
          >
            <div className="font-heading text-4xl sm:text-5xl font-extrabold text-primary">
              <StatCounter target={1200} format={formatInteger} />+
            </div>
            <h3 className="text-sm font-bold text-foreground">
              Active Tenants
            </h3>
            <p className="text-xs text-muted-foreground">
              Happy renters and roommates
            </p>
          </GlassCard>

          <GlassCard
            glowOnHover
            className="text-center space-y-2 !p-6 bg-card/90 border-border/70"
          >
            <div className="font-heading text-4xl sm:text-5xl font-extrabold text-emerald-700 dark:text-emerald-400">
              <StatCounter target={99.2} format={formatDecimal} />%
            </div>
            <h3 className="text-sm font-bold text-foreground">
              Payment Success
            </h3>
            <p className="text-xs text-muted-foreground">
              Automated Stripe checkout
            </p>
          </GlassCard>

          <GlassCard
            glowOnHover
            className="text-center space-y-2 !p-6 bg-card/90 border-border/70"
          >
            <div className="font-heading text-4xl sm:text-5xl font-extrabold text-amber-600 dark:text-amber-400">
              &lt; <StatCounter target={24} format={formatInteger} />h
            </div>
            <h3 className="text-sm font-bold text-foreground">
              Viewing Confirmation
            </h3>
            <p className="text-xs text-muted-foreground">
              Rapid owner response time
            </p>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
