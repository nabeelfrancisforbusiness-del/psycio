import type { FlatSeat } from "../types/venue";
import { getSeatPrice } from "../hooks/useSeating";

interface SelectionSummaryProps {
  selectedIds: Set<string>;
  allSeats: FlatSeat[];
  onClear: () => void;
  maxSeats: number;
}

export function SelectionSummary({
  selectedIds,
  allSeats,
  onClear,
  maxSeats,
}: SelectionSummaryProps) {
  const selected = allSeats.filter((s) => selectedIds.has(s.id));
  const subtotal = selected.reduce((sum, s) => sum + getSeatPrice(s.priceTier), 0);
  const remaining = maxSeats - selected.length;

  if (selected.length === 0) {
    return (
      <div className="summary empty-summary">
        <p className="summary-hint">Select up to {maxSeats} seats</p>
      </div>
    );
  }

  return (
    <div className="summary">
      <div className="summary-header">
        <span className="summary-title">Your Seats ({selected.length}/{maxSeats})</span>
        <button className="clear-btn" onClick={onClear} aria-label="Clear all selected seats">
          Clear all
        </button>
      </div>

      <ul className="seat-list" aria-label="Selected seats">
        {selected.map((s) => (
          <li key={s.id} className="seat-list-item">
            <span>{s.id}</span>
            <span>SEK {getSeatPrice(s.priceTier)}</span>
          </li>
        ))}
      </ul>

      <div className="subtotal">
        <span>Subtotal</span>
        <span>SEK {subtotal}</span>
      </div>

      {remaining > 0 && (
        <p className="remaining-hint">You can select {remaining} more seat{remaining > 1 ? "s" : ""}</p>
      )}
      {remaining === 0 && (
        <p className="remaining-hint full">Maximum seats selected</p>
      )}

      <button className="checkout-btn" aria-label="Proceed to checkout">
        Proceed to Checkout →
      </button>
    </div>
  );
}
