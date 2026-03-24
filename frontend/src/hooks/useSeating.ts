import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import type { FlatSeat } from "../types/venue";

const STORAGE_KEY = "seating_selection";
const MAX_SEATS = 8;

const PRICE_TIERS: Record<number, number> = {
  1: 149,
  2: 99,
  3: 59,
  4: 29,
};

export function getSeatPrice(tier: number): number {
  return PRICE_TIERS[tier] ?? 49;
}

function loadPersistedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as string[];
      return new Set(parsed);
    }
  } catch {
    // ignore
  }
  return new Set();
}

export function useSeating(flatSeats: FlatSeat[]) {
  const validSeatIds = useMemo(() => new Set(flatSeats.map((s) => s.id)), [flatSeats]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(loadPersistedIds);
  const [focusedSeat, setFocusedSeat] = useState<FlatSeat | null>(null);
  const hasReconciled = useRef(false);

  // New venue data: run reconciliation again for persisted selection
  useEffect(() => {
    hasReconciled.current = false;
  }, [validSeatIds]);

  // When venue loads, filter persisted IDs to only include seats that exist in current venue
  useEffect(() => {
    if (flatSeats.length === 0 || hasReconciled.current) return;
    hasReconciled.current = true;
    setSelectedIds((prev) => {
      const filtered = new Set([...prev].filter((id) => validSeatIds.has(id)));
      return filtered.size === prev.size ? prev : filtered;
    });
  }, [flatSeats.length, validSeatIds]);

  useEffect(() => {
    setFocusedSeat((prev) => {
      if (!prev) return null;
      return flatSeats.find((s) => s.id === prev.id) ?? null;
    });
  }, [flatSeats]);

  // Persist selection
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...selectedIds]));
  }, [selectedIds]);

  const toggleSeat = useCallback(
    (seat: FlatSeat) => {
      if (seat.status !== "available") return;
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(seat.id)) {
          next.delete(seat.id);
        } else {
          if (next.size >= MAX_SEATS) return prev;
          next.add(seat.id);
        }
        return next;
      });
    },
    []
  );

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  return {
    selectedIds,
    focusedSeat,
    setFocusedSeat,
    toggleSeat,
    clearSelection,
    maxSeats: MAX_SEATS,
    canSelectMore: selectedIds.size < MAX_SEATS,
  };
}
