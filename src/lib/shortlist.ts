"use client";

import { useCallback, useEffect, useState } from "react";

export const SHORTLIST_STORAGE_KEY = "um_shortlist_ids";
export const COMPARE_STORAGE_KEY = "um_compare_ids";
export const SHORTLIST_EVENT = "urbanmatch-shortlist-changed";
export const MAX_SHORTLIST_ITEMS = 12;
export const MAX_COMPARE_ITEMS = 3;

function readIdList(key: string, maxItems: number): string[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = Array.from(
      new Set(
        parsed.filter((item): item is string => typeof item === "string"),
      ),
    );
    return unique.slice(0, maxItems);
  } catch {
    return [];
  }
}

function writeIdList(key: string, ids: string[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(ids));
  window.dispatchEvent(new Event(SHORTLIST_EVENT));
}

export function getShortlistIds(): string[] {
  return readIdList(SHORTLIST_STORAGE_KEY, MAX_SHORTLIST_ITEMS);
}

export function getCompareIds(): string[] {
  return readIdList(COMPARE_STORAGE_KEY, MAX_COMPARE_ITEMS);
}

export function useShortlist() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const syncFromStorage = useCallback(() => {
    setSavedIds(getShortlistIds());
    setCompareIds(getCompareIds());
  }, []);

  useEffect(() => {
    syncFromStorage();
    window.addEventListener(SHORTLIST_EVENT, syncFromStorage);
    window.addEventListener("storage", syncFromStorage);
    return () => {
      window.removeEventListener(SHORTLIST_EVENT, syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, [syncFromStorage]);

  const toggleSave = useCallback((propertyId: string): boolean => {
    const currentSaved = getShortlistIds();
    const exists = currentSaved.includes(propertyId);

    if (exists) {
      const nextSaved = currentSaved.filter((id) => id !== propertyId);
      const nextCompare = getCompareIds().filter((id) => id !== propertyId);
      writeIdList(COMPARE_STORAGE_KEY, nextCompare);
      writeIdList(SHORTLIST_STORAGE_KEY, nextSaved);
      return false;
    }

    if (currentSaved.length >= MAX_SHORTLIST_ITEMS) {
      return false;
    }

    writeIdList(SHORTLIST_STORAGE_KEY, [propertyId, ...currentSaved]);
    return true;
  }, []);

  const toggleCompare = useCallback((propertyId: string): boolean => {
    const currentCompare = getCompareIds();
    const exists = currentCompare.includes(propertyId);

    if (exists) {
      writeIdList(
        COMPARE_STORAGE_KEY,
        currentCompare.filter((id) => id !== propertyId),
      );
      return false;
    }

    if (currentCompare.length >= MAX_COMPARE_ITEMS) {
      return false;
    }

    const currentSaved = getShortlistIds();
    if (
      !currentSaved.includes(propertyId) &&
      currentSaved.length < MAX_SHORTLIST_ITEMS
    ) {
      writeIdList(SHORTLIST_STORAGE_KEY, [propertyId, ...currentSaved]);
    }

    writeIdList(COMPARE_STORAGE_KEY, [...currentCompare, propertyId]);
    return true;
  }, []);

  const removeSaved = useCallback((propertyId: string): void => {
    const nextSaved = getShortlistIds().filter((id) => id !== propertyId);
    const nextCompare = getCompareIds().filter((id) => id !== propertyId);
    writeIdList(COMPARE_STORAGE_KEY, nextCompare);
    writeIdList(SHORTLIST_STORAGE_KEY, nextSaved);
  }, []);

  const clearShortlist = useCallback((): void => {
    writeIdList(COMPARE_STORAGE_KEY, []);
    writeIdList(SHORTLIST_STORAGE_KEY, []);
  }, []);

  const clearCompare = useCallback((): void => {
    writeIdList(COMPARE_STORAGE_KEY, []);
  }, []);

  const isSaved = useCallback(
    (propertyId: string) => savedIds.includes(propertyId),
    [savedIds],
  );

  const isComparing = useCallback(
    (propertyId: string) => compareIds.includes(propertyId),
    [compareIds],
  );

  return {
    savedIds,
    compareIds,
    isSaved,
    isComparing,
    toggleSave,
    toggleCompare,
    removeSaved,
    clearShortlist,
    clearCompare,
    maxSaved: MAX_SHORTLIST_ITEMS,
    maxCompare: MAX_COMPARE_ITEMS,
  };
}
