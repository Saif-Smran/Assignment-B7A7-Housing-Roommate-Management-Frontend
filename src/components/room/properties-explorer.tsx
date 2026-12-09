"use client";

import {
  Columns2,
  LayoutGrid,
  Map as MapIcon,
  Sliders,
  Sparkles,
} from "lucide-react";
import dynamic from "next/dynamic";
import * as React from "react";
import { PropertyCard } from "@/components/room/property-card";
import {
  ROOMMATE_PROFILE_EVENT,
  RoommateQuizDialog,
} from "@/components/room/roommate-quiz-dialog";
import { Button } from "@/components/ui/button";
import type { PropertyDetails } from "@/interfaces";
import {
  calculateRoomMatch,
  loadRoommateProfile,
  type RoommateProfile,
} from "@/lib/roommate-match";

const PropertiesMapView = dynamic(
  () => import("@/components/room/properties-map-view"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[480px] lg:h-[640px] w-full rounded-2xl bg-muted/40 animate-pulse flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
        <MapIcon className="h-6 w-6 text-indigo-500 animate-bounce" />
        <span>Loading Interactive Bangladesh Map...</span>
      </div>
    ),
  },
);

type ViewMode = "list" | "split" | "map";

export function PropertiesExplorer({
  properties,
  sortBy,
}: {
  properties: PropertyDetails[];
  sortBy?: string;
}) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("list");
  const [hoveredPropertyId, setHoveredPropertyId] = React.useState<
    string | null
  >(null);
  const [isQuizOpen, setIsQuizOpen] = React.useState(false);
  const [profile, setProfile] = React.useState<RoommateProfile | null>(null);

  const syncProfile = React.useCallback(() => {
    setProfile(loadRoommateProfile());
  }, []);

  React.useEffect(() => {
    syncProfile();
    window.addEventListener(ROOMMATE_PROFILE_EVENT, syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener(ROOMMATE_PROFILE_EVENT, syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, [syncProfile]);

  const orderedProperties = React.useMemo(() => {
    if (sortBy !== "match" || !profile) {
      return properties;
    }
    return [...properties].sort((a, b) => {
      const scoreA = calculateRoomMatch(profile, a).score;
      const scoreB = calculateRoomMatch(profile, b).score;
      return scoreB - scoreA;
    });
  }, [properties, profile, sortBy]);

  return (
    <div className="space-y-6">
      {/* Match Quiz Banner + List / Split / Map Toggle Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-500/5 via-card to-purple-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">
              {profile
                ? `Match % Active — Budget up to ৳${profile.monthlyBudget.toLocaleString()}/mo (${profile.preferredCity})`
                : "Find Your Match % Across All Listings"}
            </p>
            <p className="text-xs text-muted-foreground">
              {profile
                ? "Cards display personalized compatibility scores. Use Sort by → Best Match % to rank top fits."
                : "Take our 30-second lifestyle & budget quiz to unlock compatibility scores on every card."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant={profile ? "outline" : "default"}
            size="sm"
            onClick={() => setIsQuizOpen(true)}
            className={`rounded-xl text-xs gap-1.5 ${
              profile
                ? ""
                : "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            {profile ? "Edit Match Quiz" : "Take Match Quiz"}
          </Button>

          {/* View Mode Switcher */}
          <fieldset
            aria-label="Property results view mode"
            className="inline-flex items-center rounded-xl border border-border/80 bg-background p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "list"
                  ? "bg-indigo-600 text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              aria-pressed={viewMode === "split"}
              className={`hidden md:inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "split"
                  ? "bg-indigo-600 text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              aria-pressed={viewMode === "map"}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "map"
                  ? "bg-indigo-600 text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </fieldset>
        </div>
      </div>

      {/* Results View */}
      {viewMode === "list" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {orderedProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}

      {viewMode === "map" && (
        <PropertiesMapView
          properties={orderedProperties}
          hoveredPropertyId={hoveredPropertyId}
          onHoverProperty={setHoveredPropertyId}
        />
      )}

      {viewMode === "split" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {orderedProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isHighlighted={hoveredPropertyId === property.id}
                onHoverChange={(hovered) =>
                  setHoveredPropertyId(hovered ? property.id : null)
                }
              />
            ))}
          </div>
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <PropertiesMapView
              properties={orderedProperties}
              hoveredPropertyId={hoveredPropertyId}
              onHoverProperty={setHoveredPropertyId}
            />
          </div>
        </div>
      )}

      <RoommateQuizDialog
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
      />
    </div>
  );
}
