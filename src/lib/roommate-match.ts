import type { PropertyDetails } from "@/interfaces";

export type SleepSchedule = "EARLY_BIRD" | "FLEXIBLE" | "NIGHT_OWL";
export type CleanlinessLevel = "TIDY" | "MODERATE" | "RELAXED";
export type NoisePreference = "QUIET" | "MODERATE" | "SOCIAL";
export type GuestPolicy = "NO_GUESTS" | "OCCASIONAL" | "FREQUENT";

export interface RoommateProfile {
  sleepSchedule: SleepSchedule;
  cleanliness: CleanlinessLevel;
  noisePreference: NoisePreference;
  guestPolicy: GuestPolicy;
  monthlyBudget: number;
  preferredCity: string;
  preferredRoomType: string;
}

export interface RoomMatchResult {
  score: number;
  label: "Great Match" | "Good Match" | "Fair Match";
  reasons: string[];
  mismatches: string[];
}

export const ROOMMATE_PROFILE_STORAGE_KEY = "um_roommate_profile";

export const DEFAULT_ROOMMATE_PROFILE: RoommateProfile = {
  sleepSchedule: "FLEXIBLE",
  cleanliness: "MODERATE",
  noisePreference: "MODERATE",
  guestPolicy: "OCCASIONAL",
  monthlyBudget: 15000,
  preferredCity: "Dhaka",
  preferredRoomType: "ANY",
};

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getPropertyStartingRent(property: PropertyDetails): number | null {
  const rooms = property.rooms ?? [];
  const available = rooms.filter((room) => room.isAvailable);
  const candidates = available.length > 0 ? available : rooms;
  const rents = candidates
    .map((room) => room.rentAmount)
    .filter((rent) => typeof rent === "number" && rent > 0);
  if (rents.length === 0) return null;
  return Math.min(...rents);
}

function hasSharedRooms(property: PropertyDetails): boolean {
  const rooms = property.rooms ?? [];
  return rooms.some(
    (room) =>
      room.capacity > 1 ||
      room.roomType.toLowerCase().includes("shared") ||
      room.roomType.toLowerCase().includes("double") ||
      room.roomType.toLowerCase().includes("hostel"),
  );
}

function isQuietFriendlyProperty(property: PropertyDetails): boolean {
  const combined = [
    property.propertyType,
    property.title,
    property.description ?? "",
    ...(property.amenities ?? []),
  ]
    .join(" ")
    .toLowerCase();

  return (
    combined.includes("study") ||
    combined.includes("quiet") ||
    combined.includes("studio") ||
    combined.includes("private") ||
    combined.includes("apartment")
  );
}

export function calculateRoomMatch(
  profile: RoommateProfile,
  property: PropertyDetails,
): RoomMatchResult {
  let score = 45;
  const reasons: string[] = [];
  const mismatches: string[] = [];

  // 1. City / Location alignment (up to +20 / -10)
  const preferredCity = profile.preferredCity.trim().toLowerCase();
  if (preferredCity && preferredCity !== "any") {
    const cityMatch =
      property.city.toLowerCase().includes(preferredCity) ||
      property.address.toLowerCase().includes(preferredCity);
    if (cityMatch) {
      score += 20;
      reasons.push(`Located in your preferred city (${property.city})`);
    } else {
      score -= 10;
      mismatches.push(
        `Located in ${property.city} instead of ${profile.preferredCity}`,
      );
    }
  } else {
    score += 10;
  }

  // 2. Budget alignment (up to +20 / -20)
  const startingRent = getPropertyStartingRent(property);
  if (startingRent !== null && profile.monthlyBudget > 0) {
    if (startingRent <= profile.monthlyBudget) {
      score += 20;
      reasons.push(
        `Starting rent BDT ${startingRent.toLocaleString()} fits within your BDT ${profile.monthlyBudget.toLocaleString()} budget`,
      );
    } else if (startingRent <= profile.monthlyBudget * 1.15) {
      score += 8;
      mismatches.push(
        `Starting rent (BDT ${startingRent.toLocaleString()}) is slightly above your budget`,
      );
    } else {
      score -= 18;
      mismatches.push(
        `Starting rent (BDT ${startingRent.toLocaleString()}) exceeds your BDT ${profile.monthlyBudget.toLocaleString()} budget`,
      );
    }
  }

  // 3. Room type alignment (up to +12 / -6)
  const preferredType = profile.preferredRoomType.trim().toLowerCase();
  const rooms = property.rooms ?? [];
  if (preferredType && preferredType !== "any") {
    const typeMatches =
      rooms.some((room) =>
        room.roomType.toLowerCase().includes(preferredType),
      ) || property.propertyType.toLowerCase().includes(preferredType);

    if (typeMatches) {
      score += 12;
      reasons.push(`Offers ${profile.preferredRoomType} room options`);
    } else {
      score -= 6;
      mismatches.push(`No exact ${profile.preferredRoomType} room type listed`);
    }
  } else {
    score += 6;
  }

  // 4. Lifestyle, noise, guest & cleanliness compatibility
  const shared = hasSharedRooms(property);
  const quietFriendly = isQuietFriendlyProperty(property);
  const amenitiesLower = (property.amenities ?? []).map((a) => a.toLowerCase());

  if (profile.noisePreference === "QUIET") {
    if (quietFriendly && !shared) {
      score += 10;
      reasons.push(
        "Private/quiet-friendly environment suits quiet study or rest",
      );
    } else if (shared) {
      score -= 8;
      mismatches.push(
        "Shared rooms may be livelier than your quiet preference",
      );
    }
  } else if (profile.noisePreference === "SOCIAL") {
    if (shared) {
      score += 10;
      reasons.push("Shared living setup fits a social roommate preference");
    } else {
      score += 4;
    }
  } else {
    score += 6;
  }

  if (profile.sleepSchedule === "EARLY_BIRD" && shared) {
    score -= 3;
  } else if (profile.sleepSchedule === "FLEXIBLE") {
    score += 4;
    reasons.push(
      "Flexible sleep schedule adapts well to shared or private floors",
    );
  } else if (!shared) {
    score += 4;
    reasons.push("Private room setup supports independent sleep hours");
  }

  if (profile.cleanliness === "TIDY") {
    const hasHousekeeping = amenitiesLower.some(
      (item) =>
        item.includes("clean") ||
        item.includes("housekeeping") ||
        item.includes("laundry") ||
        item.includes("maintenance"),
    );
    if (hasHousekeeping) {
      score += 6;
      reasons.push("Includes cleaning/laundry amenities matching tidy habits");
    }
  }

  if (profile.guestPolicy === "NO_GUESTS" && shared) {
    score -= 4;
    mismatches.push("Shared spaces may have occasional roommate visitors");
  } else if (profile.guestPolicy === "FREQUENT" && !shared) {
    score += 3;
  }

  // 5. Availability bonus
  const availableCount = rooms.filter((room) => room.isAvailable).length;
  if (availableCount > 0) {
    score += 4;
    reasons.push(
      `${availableCount} room${availableCount > 1 ? "s" : ""} currently available`,
    );
  } else if (rooms.length > 0) {
    score -= 12;
    mismatches.push("All listed rooms are currently occupied");
  }

  const finalScore = clampScore(score);
  const label: RoomMatchResult["label"] =
    finalScore >= 78
      ? "Great Match"
      : finalScore >= 55
        ? "Good Match"
        : "Fair Match";

  return {
    score: finalScore,
    label,
    reasons,
    mismatches,
  };
}

export function loadRoommateProfile(): RoommateProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(ROOMMATE_PROFILE_STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<RoommateProfile>;
    return {
      sleepSchedule:
        parsed.sleepSchedule ?? DEFAULT_ROOMMATE_PROFILE.sleepSchedule,
      cleanliness: parsed.cleanliness ?? DEFAULT_ROOMMATE_PROFILE.cleanliness,
      noisePreference:
        parsed.noisePreference ?? DEFAULT_ROOMMATE_PROFILE.noisePreference,
      guestPolicy: parsed.guestPolicy ?? DEFAULT_ROOMMATE_PROFILE.guestPolicy,
      monthlyBudget:
        typeof parsed.monthlyBudget === "number"
          ? parsed.monthlyBudget
          : DEFAULT_ROOMMATE_PROFILE.monthlyBudget,
      preferredCity:
        typeof parsed.preferredCity === "string"
          ? parsed.preferredCity
          : DEFAULT_ROOMMATE_PROFILE.preferredCity,
      preferredRoomType:
        typeof parsed.preferredRoomType === "string"
          ? parsed.preferredRoomType
          : DEFAULT_ROOMMATE_PROFILE.preferredRoomType,
    };
  } catch {
    return null;
  }
}

export function saveRoommateProfile(profile: RoommateProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ROOMMATE_PROFILE_STORAGE_KEY, JSON.stringify(profile));
}

export function clearRoommateProfile(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ROOMMATE_PROFILE_STORAGE_KEY);
}
