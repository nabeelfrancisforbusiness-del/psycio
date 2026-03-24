import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useSeating, getSeatPrice } from "./useSeating";
import type { FlatSeat } from "../types/venue";

describe("getSeatPrice", () => {
  it("returns correct price for known tiers", () => {
    expect(getSeatPrice(1)).toBe(149);
    expect(getSeatPrice(2)).toBe(99);
    expect(getSeatPrice(3)).toBe(59);
    expect(getSeatPrice(4)).toBe(29);
  });

  it("returns default for unknown tier", () => {
    expect(getSeatPrice(99)).toBe(49);
  });
});

function makeSeat(id: string, status: FlatSeat["status"] = "available"): FlatSeat {
  return {
    id,
    col: 1,
    x: 0,
    y: 0,
    priceTier: 1,
    status,
    sectionId: "A",
    sectionLabel: "Section A",
    rowIndex: 1,
  };
}

describe("useSeating", () => {
  const seats = [
    makeSeat("A-1-1"),
    makeSeat("A-1-2"),
    makeSeat("A-1-3", "sold"),
    ...Array.from({ length: 10 }, (_, i) => makeSeat(`A-1-${i + 4}`)),
  ];

  beforeEach(() => {
    localStorage.clear();
  });

  it("starts with empty selection when localStorage is empty", () => {
    const { result } = renderHook(() => useSeating(seats));
    expect(result.current.selectedIds.size).toBe(0);
    expect(result.current.canSelectMore).toBe(true);
    expect(result.current.maxSeats).toBe(8);
  });

  it("toggles seat selection", () => {
    const { result } = renderHook(() => useSeating(seats));

    act(() => {
      result.current.toggleSeat(seats[0]);
    });
    expect(result.current.selectedIds.has("A-1-1")).toBe(true);

    act(() => {
      result.current.toggleSeat(seats[0]);
    });
    expect(result.current.selectedIds.has("A-1-1")).toBe(false);
  });

  it("does not select sold seats", () => {
    const { result } = renderHook(() => useSeating(seats));

    act(() => {
      result.current.toggleSeat(seats[2]); // sold
    });
    expect(result.current.selectedIds.size).toBe(0);
  });

  it("limits selection to 8 seats", () => {
    const { result } = renderHook(() => useSeating(seats));

    for (let i = 0; i < 9; i++) {
      act(() => {
        result.current.toggleSeat(seats[i]);
      });
    }
    expect(result.current.selectedIds.size).toBe(8);
    expect(result.current.canSelectMore).toBe(false);
  });

  it("clears all selections", () => {
    const { result } = renderHook(() => useSeating(seats));

    act(() => {
      result.current.toggleSeat(seats[0]);
      result.current.toggleSeat(seats[1]);
    });
    expect(result.current.selectedIds.size).toBe(2);

    act(() => {
      result.current.clearSelection();
    });
    expect(result.current.selectedIds.size).toBe(0);
  });

  it("filters persisted IDs not in current venue", async () => {
    localStorage.setItem("seating_selection", JSON.stringify(["A-1-1", "GHOST-1", "A-1-2"]));

    const { result } = renderHook(() => useSeating(seats));

    await waitFor(() => {
      expect(result.current.selectedIds.has("A-1-1")).toBe(true);
      expect(result.current.selectedIds.has("A-1-2")).toBe(true);
      expect(result.current.selectedIds.has("GHOST-1")).toBe(false);
      expect(result.current.selectedIds.size).toBe(2);
    });
  });
});
