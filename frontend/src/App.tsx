import { useMemo } from "react";
import { useVenue } from "./hooks/useVenue";
import { useSeating } from "./hooks/useSeating";
import { SeatingMap } from "./components/SeatingMap";
import { SeatPanel } from "./components/SeatPanel";
import { SelectionSummary } from "./components/SelectionSummary";
import { Legend } from "./components/Legend";
import type { FlatSeat } from "./types/venue";

export default function App() {
  const { venue, flatSeats, loading, error } = useVenue("/venue.json");
  const {
    selectedIds,
    focusedSeat,
    setFocusedSeat,
    toggleSeat,
    clearSelection,
    maxSeats,
  } = useSeating(flatSeats);

  const focusedSeatId = focusedSeat?.id ?? null;

  const isFocusedSelected = useMemo(
    () => (focusedSeat ? selectedIds.has(focusedSeat.id) : false),
    [focusedSeat, selectedIds]
  );

  const handleSeatSelect = (seat: FlatSeat) => {
    toggleSeat(seat);
  };

  if (loading) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading venue map…</p>
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className="error-screen" role="alert">
        <p>Failed to load venue: {error}</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1 className="venue-name">{venue.name}</h1>
            <p className="venue-subtitle">Interactive Seating Map</p>
          </div>
          <div className="seat-counter" aria-live="polite" aria-atomic="true">
            <span className="counter-num">{selectedIds.size}</span>
            <span className="counter-max">/{maxSeats}</span>
            <span className="counter-label">seats</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="map-container" aria-label="Seating map" role="region">
          <SeatingMap
            mapDims={venue.map}
            seats={flatSeats}
            selectedIds={selectedIds}
            focusedSeatId={focusedSeatId}
            onSeatSelect={handleSeatSelect}
            onSeatFocus={setFocusedSeat}
          />
          <Legend />
        </div>

        <aside className="sidebar" aria-label="Seat details and selection">
          <SeatPanel seat={focusedSeat} isSelected={isFocusedSelected} />
          <SelectionSummary
            selectedIds={selectedIds}
            allSeats={flatSeats}
            onClear={clearSelection}
            maxSeats={maxSeats}
          />
        </aside>
      </main>
    </div>
  );
}
