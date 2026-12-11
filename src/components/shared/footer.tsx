"use client";

import { Building2, Mail, MapPin } from "lucide-react";
import { BigBack, EyebrowPill, StatusDot, WaitlistForm } from "performative-ui";
import { useState } from "react";
import { toast } from "react-toastify";

export function Footer() {
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubscribe = (submittedEmail: string) => {
    const trimmed = submittedEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubscribedEmail(trimmed);
    toast.success("Subscribed to UrbanMatch room & roommate alerts!");
  };

  return (
    <div className="w-full border-t border-border/50 bg-background">
      {/* Alert / Waitlist Strip powered by Performative UI WaitlistForm */}
      <div className="border-b border-border/50 bg-muted/20 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl flex flex-col items-center text-center gap-4">
          <EyebrowPill icon={<StatusDot />}>
            Weekly Dhaka &amp; Chattogram Drop Alerts
          </EyebrowPill>
          <div className="flex items-center gap-2 text-foreground">
            <Building2 className="h-5 w-5 text-primary" />
            <h3 className="font-heading text-xl sm:text-2xl font-bold tracking-tight">
              Get Verified Room Alerts Before They Fill
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl">
            Receive curated room openings, verified owner drops, and roommate
            match highlights straight to your inbox.
          </p>

          <WaitlistForm
            placeholder="you@university.edu.bd"
            ctaLabel={subscribedEmail ? "Subscribed" : "Notify Me"}
            onSubmit={handleSubscribe}
            footnote={
              subscribedEmail
                ? `Subscribed as ${subscribedEmail}. No spam ever.`
                : "Dhanmondi, Dhaka 1205 · support@urbanmatch.app"
            }
          />

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              Dhanmondi, Dhaka 1205, Bangladesh
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-primary" />
              support@urbanmatch.app
            </span>
          </div>
        </div>
      </div>

      {/* BigBack Wordmark Footer */}
      <BigBack
        company="UrbanMatch"
        gradient
        columns={[
          {
            heading: "Explore",
            links: [
              { label: "Home Overview", href: "/" },
              { label: "Browse Rooms & Map", href: "/properties" },
              { label: "About UrbanMatch", href: "/about" },
              { label: "FAQ", href: "/faq" },
            ],
          },
          {
            heading: "Workspaces",
            links: [
              { label: "Tenant Portal", href: "/dashboard/tenant" },
              { label: "Owner Portal", href: "/dashboard/owner" },
              { label: "Admin Analytics", href: "/dashboard/admin" },
              { label: "List Your Property", href: "/register?role=OWNER" },
            ],
          },
          {
            heading: "Trust & Support",
            links: [
              { label: "Sign In & Demo Access", href: "/login" },
              { label: "Contact Support", href: "/contact" },
              { label: "Terms & Privacy", href: "/terms" },
            ],
          },
        ]}
        social={[
          { label: "Browse Rooms", href: "/properties" },
          { label: "Terms & Privacy", href: "/terms" },
          { label: "Help Desk", href: "/contact" },
        ]}
        copyright="© 2026 UrbanMatch Housing Inc."
      />
    </div>
  );
}
