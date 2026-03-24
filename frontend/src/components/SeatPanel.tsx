import type { FlatSeat } from "../types/venue";
import { getSeatPrice } from "../hooks/useSeating";

interface SeatPanelProps {
  seat: FlatSeat | null;
  isSelected: boolean;
}

const STATUS_BADGE: Record<string, { label: string; color: string }> = {
  available: { label: "Available", color: "#22c55e" },
  reserved: { label: "Reserved", color: "#f59e0b" },
  sold: { label: "Sold", color: "#ef4444" },
  held: { label: "Held", color: "#a855f7" },
};

export function SeatPanel({ seat, isSelected }: SeatPanelProps) {
  if (!seat) {
    return (
      <div className="seat-panel empty">
        <p>Click a seat to see details</p>
      </div>
    );
  }

  const badge = STATUS_BADGE[seat.status] ?? { label: seat.status, color: "#6b7280" };
  const price = getSeatPrice(seat.priceTier);

  return (
    <div className="seat-panel">
      <div className="seat-panel-header">
        <span className="seat-id">{seat.id}</span>
        <span className="status-badge" style={{ background: badge.color }}>
          {badge.label}
        </span>
      </div>
      <div className="seat-details">
        <Row label="Section" value={seat.sectionLabel} />
        <Row label="Row" value={String(seat.rowIndex)} />
        <Row label="Seat" value={String(seat.col)} />
        <Row label="Price Tier" value={`Tier ${seat.priceTier}`} />
        <Row label="Price" value={`SEK ${price}`} />
      </div>
      {isSelected && (
        <div className="selected-indicator">✓ Selected</div>
      )}
      {seat.status === "available" && !isSelected && (
        <p className="hint">Press Enter or click to select</p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  );
}
