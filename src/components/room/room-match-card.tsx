"use client";

import { AlertTriangle, CheckCircle2, Sliders, Sparkles } from "lucide-react";
import * as React from "react";
import {
  ROOMMATE_PROFILE_EVENT,
  RoommateQuizDialog,
} from "@/components/room/roommate-quiz-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PropertyDetails } from "@/interfaces";
import {
  calculateRoomMatch,
  loadRoommateProfile,
  type RoommateProfile,
} from "@/lib/roommate-match";

export function RoomMatchCard({ property }: { property: PropertyDetails }) {
  const [profile, setProfile] = React.useState<RoommateProfile | null>(null);
  const [isQuizOpen, setIsQuizOpen] = React.useState(false);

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

  return (
    <>
      <div className="rounded-2xl border border-purple-500/25 bg-gradient-to-br from-purple-500/5 via-card to-indigo-500/5 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-heading text-base sm:text-lg font-bold text-foreground">
                Lifestyle & Budget Compatibility
              </h2>
              <p className="text-xs text-muted-foreground">
                {match
                  ? `Scored against your saved preferences (৳${profile?.monthlyBudget.toLocaleString()}/mo budget)`
                  : "Take our 30-second quiz to see how well this property fits your lifestyle."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {match && (
              <Badge
                variant={
                  match.score >= 78
                    ? "success"
                    : match.score >= 55
                      ? "default"
                      : "secondary"
                }
                className="px-3 py-1 text-xs font-bold"
              >
                {match.score}% {match.label}
              </Badge>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsQuizOpen(true)}
              className="rounded-xl text-xs gap-1.5"
            >
              <Sliders className="h-3.5 w-3.5" />
              {match ? "Adjust Quiz" : "Take Match Quiz"}
            </Button>
          </div>
        </div>

        {match && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border/50">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Why it fits
              </p>
              {match.reasons.length > 0 ? (
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {match.reasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Standard match across general criteria.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Things to note
              </p>
              {match.mismatches.length > 0 ? (
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {match.mismatches.map((note) => (
                    <li key={note} className="flex items-start gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No major conflicts with your saved preferences.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <RoommateQuizDialog
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
      />
    </>
  );
}
