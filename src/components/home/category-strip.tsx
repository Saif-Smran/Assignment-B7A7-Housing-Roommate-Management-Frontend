"use client";

import {
  BedDouble,
  Building2,
  Compass,
  DoorOpen,
  Home,
  LayoutGrid,
  MapPin,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";

const CATEGORIES = [
  { label: "All Homes", href: "/properties", icon: LayoutGrid },
  {
    label: "Apartments",
    href: "/properties?propertyType=Apartment",
    icon: Building2,
  },
  { label: "Houses", href: "/properties?propertyType=House", icon: Home },
  {
    label: "Shared Flats",
    href: "/properties?propertyType=Shared%20Flat",
    icon: Users,
  },
  {
    label: "Studios",
    href: "/properties?propertyType=Studio",
    icon: DoorOpen,
  },
  {
    label: "Hostels",
    href: "/properties?propertyType=Hostel",
    icon: BedDouble,
  },
  { label: "Under ৳12k", href: "/properties?maxRent=12000", icon: Wallet },
  { label: "Dhaka", href: "/properties?city=Dhaka", icon: MapPin },
  { label: "Chattogram", href: "/properties?city=Chattogram", icon: Compass },
  { label: "Best Match", href: "/properties?sortBy=match", icon: Sparkles },
];

export function CategoryStrip() {
  return (
    <section
      aria-label="Browse properties by category"
      className="border-b border-border/60 bg-card/80 backdrop-blur-sm"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto py-3.5 no-scrollbar">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.label}
                href={category.href}
                className="group flex shrink-0 flex-col items-center gap-1.5 rounded-xl px-3 py-2 text-muted-foreground hover:bg-accent/70 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Icon className="h-4.5 w-4.5 text-muted-foreground group-hover:text-primary transition-colors" />
                <span className="text-[11px] font-semibold whitespace-nowrap">
                  {category.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
