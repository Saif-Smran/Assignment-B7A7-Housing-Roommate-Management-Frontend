import { describe, expect, it } from "vitest";
import type { PropertyDetails } from "@/interfaces";
import {
  calculateRoomMatch,
  clearRoommateProfile,
  DEFAULT_ROOMMATE_PROFILE,
  loadRoommateProfile,
  ROOMMATE_PROFILE_STORAGE_KEY,
  type RoommateProfile,
  saveRoommateProfile,
} from "@/lib/roommate-match";

function makeProperty(
  overrides: Partial<PropertyDetails> = {},
): PropertyDetails {
  return {
    id: "prop-1",
    ownerId: "owner-1",
    title: "Quiet Study Studio in Dhanmondi",
    description: "Peaceful apartment ideal for study and remote work",
    address: "Road 7, Dhanmondi",
    city: "Dhaka",
    state: "Dhaka",
    country: "Bangladesh",
    zipCode: "1205",
    propertyType: "STUDIO",
    amenities: ["Wi-Fi", "Weekly Housekeeping", "Laundry"],
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    deletedAt: null,
    rooms: [
      {
        id: "room-1",
        propertyId: "prop-1",
        roomNumber: "101",
        roomType: "Private Single",
        capacity: 1,
        rentAmount: 12000,
        securityDeposit: 12000,
        availableFrom: null,
        availableTo: null,
        isAvailable: true,
        description: null,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
        deletedAt: null,
      },
    ],
    ...overrides,
  };
}

describe("roommate-match", () => {
  it("computes deterministic Great Match score, reasons, and empty mismatches for an aligned property", () => {
    const profile: RoommateProfile = {
      sleepSchedule: "EARLY_BIRD",
      cleanliness: "TIDY",
      noisePreference: "QUIET",
      guestPolicy: "NO_GUESTS",
      monthlyBudget: 15000,
      preferredCity: "Dhaka",
      preferredRoomType: "Single",
    };

    const property = makeProperty();
    const first = calculateRoomMatch(profile, property);
    const second = calculateRoomMatch(profile, property);

    expect(first).toEqual(second);
    expect(first.score).toBeGreaterThanOrEqual(78);
    expect(first.score).toBeLessThanOrEqual(100);
    expect(first.label).toBe("Great Match");
    expect(first.mismatches).toHaveLength(0);
    expect(first.reasons.length).toBeGreaterThan(0);
    expect(first.reasons.some((r) => r.includes("Dhaka"))).toBe(true);
    expect(first.reasons.some((r) => r.includes("12,000"))).toBe(true);
  });

  it("flags mismatches and lowers score for over-budget, wrong-city, occupied shared property", () => {
    const profile: RoommateProfile = {
      sleepSchedule: "EARLY_BIRD",
      cleanliness: "TIDY",
      noisePreference: "QUIET",
      guestPolicy: "NO_GUESTS",
      monthlyBudget: 10000,
      preferredCity: "Dhaka",
      preferredRoomType: "Private",
    };

    const mismatchedProperty = makeProperty({
      city: "Chattogram",
      address: "Agrabad Commercial Area",
      propertyType: "HOSTEL",
      title: "Lively Shared Hostel",
      amenities: ["Wi-Fi"],
      rooms: [
        {
          id: "room-2",
          propertyId: "prop-1",
          roomNumber: "202",
          roomType: "Shared Double",
          capacity: 2,
          rentAmount: 22000,
          securityDeposit: 22000,
          availableFrom: null,
          availableTo: null,
          isAvailable: false,
          description: null,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
          deletedAt: null,
        },
      ],
    });

    const result = calculateRoomMatch(profile, mismatchedProperty);

    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThan(55);
    expect(result.label).toBe("Fair Match");
    expect(
      result.mismatches.some((m) => m.includes("Chattogram instead of Dhaka")),
    ).toBe(true);
    expect(result.mismatches.some((m) => m.includes("exceeds your"))).toBe(
      true,
    );
    expect(
      result.mismatches.some((m) =>
        m.includes("All listed rooms are currently occupied"),
      ),
    ).toBe(true);
  });

  it("round-trips saveRoommateProfile, loadRoommateProfile, and clearRoommateProfile in localStorage", () => {
    expect(loadRoommateProfile()).toBeNull();

    const customProfile: RoommateProfile = {
      ...DEFAULT_ROOMMATE_PROFILE,
      sleepSchedule: "NIGHT_OWL",
      monthlyBudget: 18500,
      preferredCity: "Sylhet",
    };

    saveRoommateProfile(customProfile);
    expect(localStorage.getItem(ROOMMATE_PROFILE_STORAGE_KEY)).not.toBeNull();
    expect(loadRoommateProfile()).toEqual(customProfile);

    clearRoommateProfile();
    expect(loadRoommateProfile()).toBeNull();
  });

  it("returns null when stored roommate profile JSON is corrupted", () => {
    localStorage.setItem(ROOMMATE_PROFILE_STORAGE_KEY, "{invalid-json");
    expect(loadRoommateProfile()).toBeNull();
  });
});
