"use client";

import { CheckCircle2, RotateCcw, Sparkles, Users, X } from "lucide-react";
import * as React from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  type CleanlinessLevel,
  clearRoommateProfile,
  DEFAULT_ROOMMATE_PROFILE,
  type GuestPolicy,
  loadRoommateProfile,
  type NoisePreference,
  type RoommateProfile,
  type SleepSchedule,
  saveRoommateProfile,
} from "@/lib/roommate-match";

export const ROOMMATE_PROFILE_EVENT = "urbanmatch-roommate-profile-changed";

interface RoommateQuizDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (profile: RoommateProfile) => void;
}

const SLEEP_OPTIONS: { value: SleepSchedule; label: string; hint: string }[] = [
  { value: "EARLY_BIRD", label: "Early Bird", hint: "Asleep by 10:30 PM" },
  { value: "FLEXIBLE", label: "Flexible", hint: "Adapts easily" },
  { value: "NIGHT_OWL", label: "Night Owl", hint: "Awake past midnight" },
];

const CLEANLINESS_OPTIONS: { value: CleanlinessLevel; label: string }[] = [
  { value: "TIDY", label: "Very Tidy" },
  { value: "MODERATE", label: "Balanced" },
  { value: "RELAXED", label: "Relaxed" },
];

const NOISE_OPTIONS: { value: NoisePreference; label: string }[] = [
  { value: "QUIET", label: "Quiet Study" },
  { value: "MODERATE", label: "Moderate" },
  { value: "SOCIAL", label: "Social & Lively" },
];

const GUEST_OPTIONS: { value: GuestPolicy; label: string }[] = [
  { value: "NO_GUESTS", label: "No Guests" },
  { value: "OCCASIONAL", label: "Occasional" },
  { value: "FREQUENT", label: "Frequent" },
];

const CITIES = ["Any", "Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"];
const ROOM_TYPES = ["ANY", "Single", "Shared", "Studio", "Apartment"];

export function RoommateQuizDialog({
  isOpen,
  onClose,
  onSaved,
}: RoommateQuizDialogProps) {
  const [profile, setProfile] = React.useState<RoommateProfile>(
    DEFAULT_ROOMMATE_PROFILE,
  );
  const [hasExisting, setHasExisting] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) return;
    const saved = loadRoommateProfile();
    if (saved) {
      setProfile(saved);
      setHasExisting(true);
    } else {
      setProfile(DEFAULT_ROOMMATE_PROFILE);
      setHasExisting(false);
    }
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    saveRoommateProfile(profile);
    window.dispatchEvent(new Event(ROOMMATE_PROFILE_EVENT));
    onSaved?.(profile);
    toast.success("Match profile saved! Live compatibility scores unlocked.");
    onClose();
  };

  const handleReset = () => {
    clearRoommateProfile();
    window.dispatchEvent(new Event(ROOMMATE_PROFILE_EVENT));
    setProfile(DEFAULT_ROOMMATE_PROFILE);
    setHasExisting(false);
    toast.info("Roommate match preferences cleared.");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close compatibility quiz backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-md cursor-default"
      />
      <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-border bg-card shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/80 bg-card/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400">
              <Users className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="quiz-dialog-title"
                className="font-heading text-lg font-bold text-foreground"
              >
                Roommate Compatibility Quiz
              </h2>
              <p className="text-xs text-muted-foreground">
                Set 5 quick preferences to unlock live Match % on every listing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close compatibility quiz"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5 text-left">
          {/* 1. Sleep Schedule */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              1. Sleep Schedule
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {SLEEP_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setProfile((p) => ({ ...p, sleepSchedule: opt.value }))
                  }
                  className={`rounded-xl border p-2.5 text-left transition-all ${
                    profile.sleepSchedule === opt.value
                      ? "border-indigo-600 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  <p className="text-xs font-semibold">{opt.label}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {opt.hint}
                  </p>
                </button>
              ))}
            </div>
          </fieldset>

          {/* 2. Cleanliness */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              2. Cleanliness Standard
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {CLEANLINESS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setProfile((p) => ({ ...p, cleanliness: opt.value }))
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    profile.cleanliness === opt.value
                      ? "border-indigo-600 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 3. Noise Preference */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              3. Noise & Atmosphere
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {NOISE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setProfile((p) => ({ ...p, noisePreference: opt.value }))
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    profile.noisePreference === opt.value
                      ? "border-indigo-600 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 4. Guest Policy */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              4. Guest Policy
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {GUEST_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setProfile((p) => ({ ...p, guestPolicy: opt.value }))
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    profile.guestPolicy === opt.value
                      ? "border-indigo-600 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 5. Monthly Budget + City & Room Type */}
          <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="quiz-budget-range"
                className="font-bold uppercase tracking-wider text-muted-foreground"
              >
                5. Max Monthly Rent Budget
              </label>
              <span className="font-heading text-sm font-bold text-indigo-600 dark:text-indigo-400">
                ৳{profile.monthlyBudget.toLocaleString()}/mo
              </span>
            </div>
            <input
              id="quiz-budget-range"
              type="range"
              min={5000}
              max={45000}
              step={1000}
              value={profile.monthlyBudget}
              onChange={(event) =>
                setProfile((p) => ({
                  ...p,
                  monthlyBudget: Number(event.target.value),
                }))
              }
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label htmlFor="quiz-city" className="space-y-1 text-xs">
                <span className="font-semibold text-foreground">
                  Preferred City
                </span>
                <select
                  id="quiz-city"
                  value={profile.preferredCity}
                  onChange={(event) =>
                    setProfile((p) => ({
                      ...p,
                      preferredCity: event.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>
              <label htmlFor="quiz-room-type" className="space-y-1 text-xs">
                <span className="font-semibold text-foreground">
                  Preferred Room Style
                </span>
                <select
                  id="quiz-room-type"
                  value={profile.preferredRoomType}
                  onChange={(event) =>
                    setProfile((p) => ({
                      ...p,
                      preferredRoomType: event.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs"
                >
                  {ROOM_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type === "ANY" ? "Any Room Style" : type}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
            {hasExisting ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-xs text-muted-foreground hover:text-destructive gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Quiz
              </Button>
            ) : (
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-purple-500" />
                Saved locally in your browser
              </span>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 text-xs gap-1.5"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Save & Calculate Matches
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
