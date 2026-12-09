"use client";

import {
  ArrowRight,
  GitCompareArrows,
  Heart,
  Loader2,
  MapPin,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "react-toastify";
import { getPropertyById } from "@/api/properties.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PropertyDetails } from "@/interfaces";
import { calculateRoomMatch, loadRoommateProfile } from "@/lib/roommate-match";
import { useShortlist } from "@/lib/shortlist";

interface ShortlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

function getStartingStats(property: PropertyDetails) {
  const rooms = property.rooms ?? [];
  const available = rooms.filter((room) => room.isAvailable);
  const candidates = available.length > 0 ? available : rooms;
  const rents = candidates
    .map((room) => room.rentAmount)
    .filter((rent) => typeof rent === "number" && rent > 0);
  const deposits = candidates
    .map((room) => room.securityDeposit)
    .filter((dep): dep is number => typeof dep === "number" && dep > 0);

  return {
    minRent: rents.length > 0 ? Math.min(...rents) : null,
    minDeposit: deposits.length > 0 ? Math.min(...deposits) : null,
    availableCount: available.length,
    totalCount: rooms.length,
  };
}

export function ShortlistDrawer({ isOpen, onClose }: ShortlistDrawerProps) {
  const {
    savedIds,
    compareIds,
    isComparing,
    toggleCompare,
    removeSaved,
    clearShortlist,
    clearCompare,
    maxCompare,
  } = useShortlist();

  const [propertyMap, setPropertyMap] = React.useState<
    Record<string, PropertyDetails>
  >({});
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  React.useEffect(() => {
    if (!isOpen || savedIds.length === 0) return;
    const missingIds = savedIds.filter((id) => !propertyMap[id]);
    if (missingIds.length === 0) return;

    let active = true;
    setLoading(true);
    Promise.all(missingIds.map((id) => getPropertyById(id)))
      .then((responses) => {
        if (!active) return;
        const updates: Record<string, PropertyDetails> = {};
        for (const res of responses) {
          if (res.success && res.data) {
            updates[res.data.id] = res.data;
          }
        }
        if (Object.keys(updates).length > 0) {
          setPropertyMap((prev) => ({ ...prev, ...updates }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, savedIds, propertyMap]);

  if (!isOpen) return null;

  const profile = loadRoommateProfile();
  const savedProperties = savedIds
    .map((id) => propertyMap[id])
    .filter((item): item is PropertyDetails => Boolean(item));
  const comparedProperties = compareIds
    .map((id) => propertyMap[id])
    .filter((item): item is PropertyDetails => Boolean(item));

  const handleToggleCompare = (propertyId: string) => {
    const wasComparing = isComparing(propertyId);
    const nowComparing = toggleCompare(propertyId);
    if (!wasComparing && !nowComparing) {
      toast.warning(`You can compare up to ${maxCompare} properties at once.`);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortlist-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close shortlist drawer backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-default"
      />
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-card border-l border-border shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <Heart className="h-4.5 w-4.5 fill-current" />
            </div>
            <div>
              <h2
                id="shortlist-drawer-title"
                className="font-heading text-lg font-bold text-foreground"
              >
                Saved Shortlist ({savedIds.length})
              </h2>
              <p className="text-xs text-muted-foreground">
                Select up to {maxCompare} properties to compare side-by-side
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {savedIds.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearShortlist}
                className="text-xs text-muted-foreground hover:text-destructive"
              >
                Clear All
              </Button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shortlist drawer"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading && savedProperties.length === 0 ? (
            <div className="flex h-40 items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
              Loading saved properties...
            </div>
          ) : savedIds.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-3">
              <Heart className="mx-auto h-10 w-10 text-muted-foreground/50" />
              <h3 className="font-heading text-base font-bold text-foreground">
                Your shortlist is empty
              </h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Click the heart icon on any room or property card to save it
                here and compare options side-by-side.
              </p>
              <Button
                asChild
                size="sm"
                className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <Link href="/properties" onClick={onClose}>
                  Browse Rooms
                </Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Saved Items List */}
              <div className="space-y-3">
                {savedProperties.map((property) => {
                  const stats = getStartingStats(property);
                  const comparing = isComparing(property.id);
                  const match = profile
                    ? calculateRoomMatch(profile, property)
                    : null;

                  return (
                    <div
                      key={property.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/60 p-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/properties/${property.id}`}
                            onClick={onClose}
                            className="font-heading text-sm font-bold text-foreground hover:text-indigo-600 truncate"
                          >
                            {property.title}
                          </Link>
                          {match && (
                            <Badge variant="secondary" className="text-[10px]">
                              {match.score}% Match
                            </Badge>
                          )}
                        </div>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 text-indigo-500 shrink-0" />
                          <span className="truncate">
                            {property.address}, {property.city}
                          </span>
                        </p>
                        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          {stats.minRent
                            ? `From ৳${stats.minRent.toLocaleString()}/mo`
                            : "Rent on request"}{" "}
                          · {stats.availableCount} of {stats.totalCount}{" "}
                          available
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          variant={comparing ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleToggleCompare(property.id)}
                          aria-pressed={comparing}
                          className={`rounded-xl text-xs gap-1 ${
                            comparing
                              ? "bg-indigo-600 text-white hover:bg-indigo-700"
                              : ""
                          }`}
                        >
                          <GitCompareArrows className="h-3.5 w-3.5" />
                          {comparing ? "Comparing" : "Compare"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => removeSaved(property.id)}
                          aria-label={`Remove ${property.title} from shortlist`}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Side-by-Side Comparison Table */}
              {comparedProperties.length >= 2 && (
                <div className="space-y-3 border-t border-border pt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-1.5">
                      <GitCompareArrows className="h-4 w-4 text-indigo-500" />
                      Side-by-Side Comparison ({comparedProperties.length}/
                      {maxCompare})
                    </h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={clearCompare}
                      className="text-xs text-muted-foreground"
                    >
                      Clear Compare
                    </Button>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-border">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="p-3 font-semibold text-muted-foreground">
                            Feature
                          </th>
                          {comparedProperties.map((prop) => (
                            <th
                              key={prop.id}
                              className="p-3 font-heading font-bold text-foreground min-w-[140px]"
                            >
                              <Link
                                href={`/properties/${prop.id}`}
                                onClick={onClose}
                                className="hover:text-indigo-600 line-clamp-1"
                              >
                                {prop.title}
                              </Link>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            Monthly Rent
                          </td>
                          {comparedProperties.map((prop) => {
                            const stats = getStartingStats(prop);
                            return (
                              <td
                                key={prop.id}
                                className="p-3 font-bold text-indigo-600 dark:text-indigo-400"
                              >
                                {stats.minRent
                                  ? `৳${stats.minRent.toLocaleString()}`
                                  : "N/A"}
                              </td>
                            );
                          })}
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            Deposit
                          </td>
                          {comparedProperties.map((prop) => {
                            const stats = getStartingStats(prop);
                            return (
                              <td key={prop.id} className="p-3">
                                {stats.minDeposit
                                  ? `৳${stats.minDeposit.toLocaleString()}`
                                  : "1 Month Rent"}
                              </td>
                            );
                          })}
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            City / Area
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-3">
                              {prop.address}, {prop.city}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            Property Type
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-3">
                              {prop.propertyType}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            Available Rooms
                          </td>
                          {comparedProperties.map((prop) => {
                            const stats = getStartingStats(prop);
                            return (
                              <td key={prop.id} className="p-3">
                                {stats.availableCount} / {stats.totalCount}
                              </td>
                            );
                          })}
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            Amenities
                          </td>
                          {comparedProperties.map((prop) => (
                            <td
                              key={prop.id}
                              className="p-3 text-muted-foreground"
                            >
                              {prop.amenities?.slice(0, 4).join(", ") || "—"}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            Match %
                          </td>
                          {comparedProperties.map((prop) => {
                            const match = profile
                              ? calculateRoomMatch(profile, prop)
                              : null;
                            return (
                              <td key={prop.id} className="p-3 font-semibold">
                                {match
                                  ? `${match.score}% (${match.label})`
                                  : "Take quiz"}
                              </td>
                            );
                          })}
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-muted-foreground">
                            Action
                          </td>
                          {comparedProperties.map((prop) => (
                            <td key={prop.id} className="p-3">
                              <Link
                                href={`/properties/${prop.id}`}
                                onClick={onClose}
                                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                              >
                                Open <ArrowRight className="h-3 w-3" />
                              </Link>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {comparedProperties.length === 1 && (
                <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                  Select at least 1 more saved property with
                  &ldquo;Compare&rdquo; to view the side-by-side comparison
                  table.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
