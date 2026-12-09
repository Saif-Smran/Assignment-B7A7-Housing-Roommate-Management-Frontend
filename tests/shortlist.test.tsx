import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  MAX_COMPARE_ITEMS,
  MAX_SHORTLIST_ITEMS,
  useShortlist,
} from "@/lib/shortlist";

describe("useShortlist", () => {
  it("adds, toggles, and removes saved properties", () => {
    const { result } = renderHook(() => useShortlist());

    expect(result.current.savedIds).toEqual([]);
    expect(result.current.isSaved("prop-1")).toBe(false);

    act(() => {
      const added = result.current.toggleSave("prop-1");
      expect(added).toBe(true);
    });
    expect(result.current.savedIds).toEqual(["prop-1"]);
    expect(result.current.isSaved("prop-1")).toBe(true);

    act(() => {
      result.current.toggleSave("prop-2");
    });
    expect(result.current.savedIds).toEqual(["prop-2", "prop-1"]);

    act(() => {
      const stillSaved = result.current.toggleSave("prop-1");
      expect(stillSaved).toBe(false);
    });
    expect(result.current.savedIds).toEqual(["prop-2"]);

    act(() => {
      result.current.removeSaved("prop-2");
    });
    expect(result.current.savedIds).toEqual([]);
  });

  it("caps shortlist at 12 saved properties", () => {
    const { result } = renderHook(() => useShortlist());

    act(() => {
      for (let i = 1; i <= MAX_SHORTLIST_ITEMS; i += 1) {
        expect(result.current.toggleSave(`prop-${i}`)).toBe(true);
      }
    });

    expect(result.current.savedIds).toHaveLength(12);
    expect(result.current.maxSaved).toBe(12);

    act(() => {
      const overflowResult = result.current.toggleSave("prop-13");
      expect(overflowResult).toBe(false);
    });

    expect(result.current.savedIds).toHaveLength(12);
    expect(result.current.isSaved("prop-13")).toBe(false);
  });

  it("caps compare selection at 3 rooms and removes from compare when unsaved", () => {
    const { result } = renderHook(() => useShortlist());

    act(() => {
      expect(result.current.toggleCompare("room-1")).toBe(true);
      expect(result.current.toggleCompare("room-2")).toBe(true);
      expect(result.current.toggleCompare("room-3")).toBe(true);
    });

    expect(result.current.compareIds).toHaveLength(MAX_COMPARE_ITEMS);
    expect(result.current.maxCompare).toBe(3);

    act(() => {
      expect(result.current.toggleCompare("room-4")).toBe(false);
    });
    expect(result.current.compareIds).toEqual(["room-1", "room-2", "room-3"]);
    expect(result.current.isComparing("room-4")).toBe(false);

    // Removing a saved item also clears it from compareIds
    act(() => {
      result.current.removeSaved("room-2");
    });
    expect(result.current.compareIds).toEqual(["room-1", "room-3"]);
    expect(result.current.isSaved("room-2")).toBe(false);
  });
});
