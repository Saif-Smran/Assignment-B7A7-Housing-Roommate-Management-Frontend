"use client";

import {
  ArrowRight,
  Bed,
  Building,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { toast } from "react-toastify";
import { ROOMMATE_PROFILE_EVENT } from "@/components/room/roommate-quiz-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { PropertyCardProps } from "@/interfaces";
import {
  calculateRoomMatch,
  loadRoommateProfile,
  type RoommateProfile,
} from "@/lib/roommate-match";
import { useShortlist } from "@/lib/shortlist";
export type { PropertyCardProps };

interface ExtendedPropertyCardProps extends PropertyCardProps {
  isHighlighted?: boolean;
  onHoverChange?: (hovered: boolean) => void;
}

export function PropertyCard({
  property,
  isHighlighted = false,
  onHoverChange,
}: ExtendedPropertyCardProps) {
  const { isSaved, toggleSave, maxSaved } = useShortlist();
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

  const match = React.useMemo(() => {
    if (!profile) return null;
    return calculateRoomMatch(profile, property);
  }, [profile, property]);

  const saved = isSaved(property.id);

  const primaryImg =
    property.images?.find((img) => img.isPrimary)?.url ||
    property.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80";

  const availableRooms = property.rooms?.filter((r) => r.isAvailable) || [];
  const roomCount = property.rooms?.length || 0;
  const rents = (
    availableRooms.length > 0 ? availableRooms : property.rooms || []
  ).map((room) => room.rentAmount);
  const minRent = rents.length > 0 ? Math.min(...rents) : null;

  const formattedDate = property.createdAt
    ? new Date(property.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "Verified Recent";

  const propertyHref = `/properties/${property.id}`;

  const handleToggleShortlist = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const wasSaved = saved;
    const nowSaved = toggleSave(property.id);
    if (!wasSaved && !nowSaved) {
      toast.warning(`Shortlist limit (${maxSaved}) reached.`);
      return;
    }
    toast.success(
      nowSaved
        ? `Saved "${property.title}" to shortlist.`
        : `Removed "${property.title}" from shortlist.`,
    );
  };

  return (
    <Card
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className={`group relative overflow-hidden border bg-card transition-all duration-300 flex flex-col justify-between h-full ${
        isHighlighted
          ? "border-indigo-500 ring-2 ring-indigo-500/30 shadow-xl shadow-indigo-500/10"
          : "border-border/60 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/5"
      }`}
    >
      {/* Full-card accessible link overlay */}
      <Link
        href={propertyHref}
        aria-label={`View details for ${property.title}`}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      />

      <div>
        {/* Card Header Media */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <Image
            src={primaryImg}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Badges on Image */}
          <div className="absolute top-3 left-3 right-12 flex flex-wrap gap-1.5 z-10 pointer-events-none">
            <Badge className="bg-background/95 text-foreground backdrop-blur-md shadow-sm border-none text-[11px] font-semibold px-2.5 py-0.5">
              <Building className="h-3 w-3 mr-1 text-indigo-500 inline" />
              {property.propertyType}
            </Badge>

            {availableRooms.length > 0 ? (
              <Badge
                variant="success"
                className="backdrop-blur-md shadow-sm text-[10px] font-semibold"
              >
                <CheckCircle2 className="h-3 w-3 mr-1 inline" />
                {availableRooms.length} Available
              </Badge>
            ) : (
              <Badge
                variant="warning"
                className="backdrop-blur-md shadow-sm text-[10px] font-semibold"
              >
                Fully Booked
              </Badge>
            )}
          </div>

          {/* Shortlist Heart Button (above card link overlay) */}
          <button
            type="button"
            onClick={handleToggleShortlist}
            aria-pressed={saved}
            aria-label={
              saved
                ? `Remove ${property.title} from shortlist`
                : `Save ${property.title} to shortlist`
            }
            className={`absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              saved
                ? "bg-rose-500 border-rose-400 text-white shadow-md"
                : "bg-black/50 border-white/25 text-white hover:bg-black/75"
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
          </button>

          {/* Price Tag Overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white z-10 pointer-events-none">
            <div>
              <span className="text-xs font-medium text-zinc-200 block">
                Rent Starts From
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold font-heading text-white tracking-tight">
                  ৳{minRent ? minRent.toLocaleString() : "N/A"}
                </span>
                <span className="text-xs text-zinc-200">/ month</span>
              </div>
            </div>

            {roomCount > 0 && (
              <div className="flex items-center gap-1 text-xs bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                <Bed className="h-3.5 w-3.5 text-indigo-400" />
                <span>
                  {roomCount} {roomCount === 1 ? "Room" : "Rooms"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Card Content Body */}
        <CardContent className="p-5 space-y-3">
          {/* Location & Optional Match % Meta Row */}
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium gap-2">
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
              <span className="truncate">
                {property.address}, {property.city}
              </span>
            </div>

            {match && (
              <span
                className={`inline-flex items-center gap-1 shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  match.score >= 78
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : match.score >= 55
                      ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {match.score}% Match
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="font-heading font-bold text-lg text-foreground line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {property.title}
          </h3>

          {/* Description */}
          {property.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {property.description}
            </p>
          )}

          {/* Meta Date & Amenities Chips */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Calendar className="h-3 w-3 text-indigo-500" />
              <span>Listed: {formattedDate}</span>
            </div>

            {property.amenities && property.amenities.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {property.amenities.slice(0, 3).map((amenity) => (
                  <span
                    key={amenity}
                    className="inline-flex items-center text-[10px] font-medium bg-muted/60 text-muted-foreground px-2 py-0.5 rounded-md border border-border/40"
                  >
                    {amenity}
                  </span>
                ))}
                {property.amenities.length > 3 && (
                  <span className="text-[10px] font-medium text-muted-foreground px-1.5 py-0.5">
                    +{property.amenities.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </div>

      {/* Card Footer */}
      <CardFooter className="p-5 flex items-center justify-between border-t border-border/40 mt-3 pt-3">
        {property.owner ? (
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 shrink-0 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/20">
              {property.owner.fullName.charAt(0)}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-semibold text-foreground line-clamp-1">
                {property.owner.fullName}
              </span>
              <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5">
                <ShieldCheck className="h-2.5 w-2.5 inline shrink-0" /> Verified
                Owner
              </span>
            </div>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">
            Verified Property
          </span>
        )}

        <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 group-hover:bg-indigo-700 text-white font-medium text-xs px-3 py-1.5 shadow-sm transition-colors">
          View Details
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </CardFooter>
    </Card>
  );
}
