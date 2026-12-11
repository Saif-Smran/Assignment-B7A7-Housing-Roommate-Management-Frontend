"use client";

import {
  Bath,
  Bed,
  CheckCircle2,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import type { PropertyDetails } from "@/interfaces";

interface ShowcaseItem {
  id: string;
  href: string;
  tabLabel: string;
  title: string;
  neighborhood: string;
  rent: string;
  period: string;
  image: string;
  amenities: string[];
  availabilityLabel: string;
  isAvailable: boolean;
  roomsSummary: string;
  matchHint: string;
  ownerName: string;
  ownerBadge: string;
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=85",
];

const FALLBACK_SHOWCASES: ShowcaseItem[] = [
  {
    id: "suite-1",
    href: "/properties",
    tabLabel: "Apartment",
    title: "Master Suite & Private Balcony",
    neighborhood: "Dhanmondi, Dhaka",
    rent: "৳14,500",
    period: "/month",
    image: FALLBACK_IMAGES[0],
    amenities: ["Attached Bath", "AC Ready", "Balcony View", "High-speed WiFi"],
    availabilityLabel: "Verified Available",
    isAvailable: true,
    roomsSummary: "2 Rooms",
    matchHint: "Take quiz to see Match %",
    ownerName: "Dr. Kabir H.",
    ownerBadge: "Verified Host",
  },
  {
    id: "studio-2",
    href: "/properties",
    tabLabel: "Studio",
    title: "Minimalist Modern Studio Suite",
    neighborhood: "Gulshan-1, Dhaka",
    rent: "৳22,000",
    period: "/month",
    image: FALLBACK_IMAGES[1],
    amenities: [
      "Private Kitchen",
      "24/7 Security",
      "Generator Backup",
      "High-speed WiFi",
    ],
    availabilityLabel: "Verified Available",
    isAvailable: true,
    roomsSummary: "1 Studio Unit",
    matchHint: "Single Occupancy Ready",
    ownerName: "Nafisa Rahman",
    ownerBadge: "Identity Verified",
  },
  {
    id: "shared-3",
    href: "/properties",
    tabLabel: "Shared Flat",
    title: "Spacious Room in 3-Bed Apartment",
    neighborhood: "Uttara, Dhaka",
    rent: "৳9,800",
    period: "/month",
    image: FALLBACK_IMAGES[2],
    amenities: ["Shared Hall", "Metro Access", "Maid Service", "WiFi Included"],
    availabilityLabel: "Verified Available",
    isAvailable: true,
    roomsSummary: "3 Rooms",
    matchHint: "Roommate Friendly",
    ownerName: "Engr. Rafiqul",
    ownerBadge: "Verified Landlord",
  },
];

function mapPropertyToShowcase(
  property: PropertyDetails,
  index: number,
): ShowcaseItem {
  const availableRooms =
    property.rooms?.filter((room) => room.isAvailable) ?? [];
  const candidateRooms =
    availableRooms.length > 0 ? availableRooms : (property.rooms ?? []);
  const rents = candidateRooms
    .map((room) => room.rentAmount)
    .filter((amount) => typeof amount === "number" && amount > 0);
  const minRent = rents.length > 0 ? Math.min(...rents) : null;
  const primaryImage =
    property.images?.find((img) => img.isPrimary)?.url ||
    property.images?.[0]?.url ||
    FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];

  const totalRooms = property.rooms?.length ?? 0;

  return {
    id: property.id,
    href: `/properties/${property.id}`,
    tabLabel: property.propertyType || `Listing ${index + 1}`,
    title: property.title,
    neighborhood: `${property.address}, ${property.city}`,
    rent: minRent ? `৳${minRent.toLocaleString("en-US")}` : "Contact Host",
    period: minRent ? "/month" : "",
    image: primaryImage,
    amenities:
      property.amenities && property.amenities.length > 0
        ? property.amenities.slice(0, 4)
        : ["Verified Listing", "Direct Booking", "Fair Utilities"],
    availabilityLabel:
      availableRooms.length > 0
        ? `${availableRooms.length} Available`
        : "View Units",
    isAvailable: availableRooms.length > 0,
    roomsSummary:
      totalRooms > 0
        ? `${totalRooms} ${totalRooms === 1 ? "Unit" : "Units"}`
        : property.propertyType,
    matchHint: "Instant Viewing & Application",
    ownerName: property.owner?.fullName || "Verified Owner",
    ownerBadge: "Verified Owner",
  };
}

export function HomeHeroShowcase({
  properties,
}: {
  properties?: PropertyDetails[];
}) {
  const items = React.useMemo(() => {
    if (properties && properties.length > 0) {
      return properties.slice(0, 3).map(mapPropertyToShowcase);
    }
    return FALLBACK_SHOWCASES;
  }, [properties]);

  const [activeTab, setActiveTab] = React.useState(0);
  const safeIndex = activeTab < items.length ? activeTab : 0;
  const current = items[safeIndex];

  return (
    <div className="relative w-full max-w-lg lg:max-w-none flex items-center justify-center py-4">
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute -top-12 -left-8 h-72 w-72 rounded-full bg-gradient-to-tr from-teal-500/20 to-emerald-500/15 blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute -bottom-10 -right-8 h-80 w-80 rounded-full bg-gradient-to-bl from-amber-500/15 to-teal-600/20 blur-3xl animate-pulse pointer-events-none" />

      {/* Main Glassmorphic Showcase Container */}
      <div className="relative z-10 w-full max-w-[440px] sm:max-w-[470px] rounded-3xl border border-border/70 bg-card/95 p-3.5 sm:p-4 shadow-2xl backdrop-blur-2xl transition-all duration-300">
        {/* Top Interactive Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-muted/60 mb-3 border border-border/40">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(idx)}
              className={`flex-1 truncate py-1.5 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                safeIndex === idx
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>

        {/* Media Window */}
        <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl bg-muted group">
          <Image
            src={current.image}
            alt={current.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 450px"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

          {/* Top Floating Tag: Rent */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            <div className="rounded-xl bg-background/95 backdrop-blur-md px-3 py-1.5 border border-border/40 shadow-lg text-right">
              <span className="font-heading font-extrabold text-sm text-foreground">
                {current.rent}
              </span>
              {current.period && (
                <span className="text-[10px] text-muted-foreground font-medium">
                  {current.period}
                </span>
              )}
            </div>
          </div>

          {/* Top Left Tag: Live Availability */}
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/95 text-white backdrop-blur-md px-2.5 py-1 text-[10px] font-bold shadow-md">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {current.availabilityLabel}
            </span>
          </div>

          {/* Bottom Overlay Info on Media */}
          <div className="absolute bottom-3 left-3 right-3 z-10 text-white space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-white/90 flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 text-teal-300 shrink-0" />
                <span className="truncate">{current.neighborhood}</span>
              </p>
              <span className="shrink-0 text-[11px] font-semibold bg-white/15 backdrop-blur-md px-2 py-0.5 rounded-lg">
                {current.roomsSummary}
              </span>
            </div>
            <h3 className="font-heading font-bold text-sm sm:text-base text-white tracking-tight line-clamp-1">
              {current.title}
            </h3>
          </div>
        </div>

        {/* Card Body Details */}
        <div className="pt-3 space-y-2.5">
          {/* Amenities Badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            {current.amenities.map((amenity, i) => (
              <span
                key={amenity}
                className="inline-flex items-center gap-1 rounded-lg bg-muted/70 px-2 py-0.5 text-[10px] font-medium text-foreground border border-border/40"
              >
                {i === 0 ? (
                  <Bath className="h-2.5 w-2.5 text-teal-600 dark:text-teal-400" />
                ) : null}
                {i === 1 ? (
                  <Zap className="h-2.5 w-2.5 text-amber-500" />
                ) : null}
                {i === 2 ? (
                  <Bed className="h-2.5 w-2.5 text-teal-600 dark:text-teal-400" />
                ) : null}
                {i === 3 ? (
                  <Wifi className="h-2.5 w-2.5 text-emerald-500" />
                ) : null}
                {amenity}
              </span>
            ))}
          </div>

          {/* Footer Action Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-tr from-teal-700 to-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shadow-sm">
                {current.ownerName.charAt(0)}
              </div>
              <div className="text-left min-w-0">
                <p className="font-semibold text-foreground text-[11px] leading-tight truncate">
                  {current.ownerName}
                </p>
                <p className="text-[9px] text-muted-foreground flex items-center gap-0.5">
                  <ShieldCheck className="h-2.5 w-2.5 text-emerald-500 shrink-0" />
                  {current.ownerBadge}
                </p>
              </div>
            </div>

            <Link
              href={current.href}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-primary hover:opacity-90 text-primary-foreground font-semibold text-[11px] px-3 py-1.5 shadow-md transition-all hover:gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Explore Room</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Floating Widget 1: Verified Landlord */}
        <div className="hidden sm:block absolute -top-4 -left-4 z-20 rounded-2xl border border-border/80 bg-background/95 p-2.5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-foreground">
                  Verified Owner
                </span>
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              </div>
              <p className="text-[9px] text-muted-foreground">
                Direct Lease · Zero Broker Fee
              </p>
            </div>
          </div>
        </div>

        {/* Floating Widget 2: Roommate Match */}
        <div className="hidden sm:block absolute -bottom-4 -right-4 z-20 rounded-2xl border border-border/80 bg-background/95 p-2.5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Users className="h-4.5 w-4.5" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-foreground">
                  Roommate Match
                </span>
                <Sparkles className="h-3 w-3 text-amber-500" />
              </div>
              <p className="text-[9px] text-muted-foreground max-w-[140px] truncate">
                {current.matchHint}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
