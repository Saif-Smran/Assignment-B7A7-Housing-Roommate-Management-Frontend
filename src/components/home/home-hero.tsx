"use client";

import {
  Banknote,
  Building,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Aurora,
  EyebrowPill,
  GlassCard,
  Button as PuiButton,
  StatusDot,
  WordRoll,
} from "performative-ui";
import * as React from "react";
import { HomeHeroShowcase } from "@/components/home/home-hero-showcase";
import { Input } from "@/components/ui/input";
import type { PropertyDetails } from "@/interfaces";

export function HomeHero({
  featuredProperties,
}: {
  featuredProperties?: PropertyDetails[];
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCity, setSelectedCity] = React.useState("");
  const [selectedType, setSelectedType] = React.useState("");
  const [rentBudget, setRentBudget] = React.useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedCity) params.set("city", selectedCity);
    if (selectedType) params.set("propertyType", selectedType);
    if (rentBudget) {
      if (rentBudget === "under10k") {
        params.set("maxRent", "10000");
      } else if (rentBudget === "10k-20k") {
        params.set("minRent", "10000");
        params.set("maxRent", "20000");
      } else if (rentBudget === "above20k") {
        params.set("minRent", "20000");
      }
    }
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <section className="relative overflow-x-clip min-h-[560px] flex items-center justify-center bg-gradient-to-b from-teal-50/70 via-background to-background dark:from-[#0e2220] dark:via-background dark:to-background py-12 lg:py-16 border-b border-border/50">
      {/* Subtle Architectural Wash (keeps photography & typography first) */}
      <Aurora
        className="opacity-35 dark:opacity-55"
        blobs={[
          { color: "rgba(15, 118, 110, 0.22)", x: 10, y: 15, size: 46 },
          { color: "rgba(217, 119, 6, 0.14)", x: 78, y: 12, size: 42 },
          { color: "rgba(20, 184, 166, 0.16)", x: 48, y: 72, size: 40 },
        ]}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Headlines & Airbnb-Style Multi-Filter Search Pill */}
          <div className="lg:col-span-7 flex flex-col space-y-5 text-left">
            <EyebrowPill icon={<StatusDot />} className="w-fit text-xs">
              Verified Homes &amp; Roommate Matching Across Bangladesh
            </EyebrowPill>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-[1.14]">
              <span className="block">Find Your Ideal Space &amp;</span>
              <span className="block mt-1">
                <WordRoll
                  gradient
                  intervalMs={2500}
                  words={[
                    "Verified Apartments",
                    "Compatible Roommates",
                    "Private Master Rooms",
                    "Shared Flats in Dhaka",
                  ]}
                />
              </span>
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
              Browse verified apartments, studios, and shared homes across
              Dhaka, Chattogram, and Sylhet with transparent BDT pricing,
              interactive split-map search, and Stripe Checkout.
            </p>

            {/* Floating Search Pill inside GlassCard */}
            <GlassCard
              glowOnHover
              className="!p-2.5 sm:!p-3 !rounded-2xl bg-card/95 border-border/80 shadow-xl shadow-teal-950/5"
            >
              <form
                onSubmit={handleSearch}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-left"
              >
                <div className="flex flex-col gap-0.5 px-2.5 py-1 border-b sm:border-b-0 sm:border-r border-border/60">
                  <label
                    htmlFor="hero-keyword"
                    className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"
                  >
                    <Search className="h-2.5 w-2.5 text-primary" /> Location
                  </label>
                  <Input
                    id="hero-keyword"
                    type="text"
                    placeholder="e.g. Dhanmondi"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-7 border-none bg-transparent px-1 text-xs text-foreground focus-visible:ring-2 focus-visible:ring-primary/50 placeholder:text-muted-foreground/70 shadow-none"
                  />
                </div>

                <div className="flex flex-col gap-0.5 px-2.5 py-1 border-b sm:border-b-0 sm:border-r border-border/60">
                  <label
                    htmlFor="hero-city"
                    className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"
                  >
                    <MapPin className="h-2.5 w-2.5 text-primary" /> City
                  </label>
                  <select
                    id="hero-city"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="h-7 rounded-md bg-transparent px-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
                  >
                    <option value="" className="bg-background text-foreground">
                      All Cities
                    </option>
                    <option
                      value="Dhaka"
                      className="bg-background text-foreground"
                    >
                      Dhaka
                    </option>
                    <option
                      value="Chattogram"
                      className="bg-background text-foreground"
                    >
                      Chattogram
                    </option>
                    <option
                      value="Sylhet"
                      className="bg-background text-foreground"
                    >
                      Sylhet
                    </option>
                    <option
                      value="Rajshahi"
                      className="bg-background text-foreground"
                    >
                      Rajshahi
                    </option>
                  </select>
                </div>

                <div className="flex flex-col gap-0.5 px-2.5 py-1 border-b sm:border-b-0 sm:border-r border-border/60">
                  <label
                    htmlFor="hero-type"
                    className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"
                  >
                    <Building className="h-2.5 w-2.5 text-primary" /> Type
                  </label>
                  <select
                    id="hero-type"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="h-7 rounded-md bg-transparent px-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
                  >
                    <option value="" className="bg-background text-foreground">
                      All Types
                    </option>
                    <option
                      value="Apartment"
                      className="bg-background text-foreground"
                    >
                      Apartment
                    </option>
                    <option
                      value="House"
                      className="bg-background text-foreground"
                    >
                      House
                    </option>
                    <option
                      value="Studio"
                      className="bg-background text-foreground"
                    >
                      Studio
                    </option>
                    <option
                      value="Shared Flat"
                      className="bg-background text-foreground"
                    >
                      Shared Flat
                    </option>
                    <option
                      value="Hostel"
                      className="bg-background text-foreground"
                    >
                      Hostel
                    </option>
                  </select>
                </div>

                <div className="flex flex-col gap-0.5 px-2.5 py-1 border-b sm:border-b-0 sm:border-r border-border/60">
                  <label
                    htmlFor="hero-budget"
                    className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"
                  >
                    <Banknote className="h-2.5 w-2.5 text-primary" /> Budget
                  </label>
                  <select
                    id="hero-budget"
                    value={rentBudget}
                    onChange={(e) => setRentBudget(e.target.value)}
                    className="h-7 rounded-md bg-transparent px-1 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
                  >
                    <option value="" className="bg-background text-foreground">
                      Any Budget
                    </option>
                    <option
                      value="under10k"
                      className="bg-background text-foreground"
                    >
                      &lt; ৳10k
                    </option>
                    <option
                      value="10k-20k"
                      className="bg-background text-foreground"
                    >
                      ৳10k - ৳20k
                    </option>
                    <option
                      value="above20k"
                      className="bg-background text-foreground"
                    >
                      &gt; ৳20k
                    </option>
                  </select>
                </div>

                <div className="flex items-center justify-center pt-1 sm:pt-0">
                  <PuiButton
                    type="submit"
                    variant="glow"
                    className="w-full h-10 !rounded-xl text-xs"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Search
                  </PuiButton>
                </div>
              </form>
            </GlassCard>

            {/* Popular quick tags */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground text-[11px]">
                Popular:
              </span>
              {[
                "Dhanmondi",
                "Gulshan",
                "Banani",
                "Uttara",
                "Mirpur",
                "Bashundhara",
              ].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSearchQuery(tag);
                    router.push(`/properties?q=${encodeURIComponent(tag)}`);
                  }}
                  className="rounded-full bg-card border border-border/80 px-2.5 py-0.5 text-[11px] text-foreground/85 hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Key Value Props Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border/60">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-bold text-foreground leading-tight">
                    Verified Owners
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    100% Inspected
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-teal-500/12 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <Zap className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-bold text-foreground leading-tight">
                    Direct Booking
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    Stripe Checkout
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-bold text-foreground leading-tight">
                    Roommate Match
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    Smart Compatibility
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-teal-500/12 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-bold text-foreground leading-tight">
                    Zero Broker Fee
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    Direct Rental
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Featured Property Showcase */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <HomeHeroShowcase properties={featuredProperties} />
          </div>
        </div>
      </div>
    </section>
  );
}
