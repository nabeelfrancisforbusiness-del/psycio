import { useRef, useState, useCallback, useMemo, memo } from "react";
import type { FlatSeat, VenueMap } from "../types/venue";

const SEAT_R = 10;

const STATUS_COLORS: Record<string, string> = {
  available: "#22c55e",
  reserved: "#f59e0b",
  sold: "#ef4444",
  held: "#a855f7",
  selected: "#3b82f6",
};

interface SeatCircleProps {
  seat: FlatSeat;
  isSelected: boolean;
  isFocused: boolean;
  onSelect: (seat: FlatSeat) => void;
  onFocus: (seat: FlatSeat) => void;
}

const SeatCircle = memo(function SeatCircle({
  seat,
  isSelected,
  isFocused,
  onSelect,
  onFocus,
}: SeatCircleProps) {
  const isInteractive = seat.status === "available" || isSelected;
  const fill = isSelected
    ? STATUS_COLORS.selected
    : STATUS_COLORS[seat.status] ?? "#6b7280";

  return (
    <circle
      role="button"
      aria-label={`Seat ${seat.id}, ${seat.sectionLabel} row ${seat.rowIndex}, ${seat.status}${isSelected ? ", selected" : ""}`}
      aria-pressed={isSelected}
      aria-disabled={!isInteractive}
      tabIndex={isInteractive ? 0 : -1}
      cx={seat.x}
      cy={seat.y}
      r={SEAT_R}
      fill={fill}
      opacity={seat.status === "sold" ? 0.4 : 1}
      stroke={isFocused ? "#fff" : isSelected ? "#1d4ed8" : "transparent"}
      strokeWidth={isFocused ? 2.5 : isSelected ? 2 : 0}
      style={{
        cursor: isInteractive ? "pointer" : "not-allowed",
        outline: "none",
        transition: "fill 0.15s, r 0.1s",
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onClick={() => {
        onFocus(seat);
        onSelect(seat);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onFocus(seat);
          onSelect(seat);
        }
      }}
      onFocus={() => onFocus(seat)}
    />
  );
});

interface SeatingMapProps {
  mapDims: VenueMap;
  seats: FlatSeat[];
  selectedIds: Set<string>;
  focusedSeatId: string | null;
  onSeatSelect: (seat: FlatSeat) => void;
  onSeatFocus: (seat: FlatSeat) => void;
}

export function SeatingMap({
  mapDims,
  seats,
  selectedIds,
  focusedSeatId,
  onSeatSelect,
  onSeatFocus,
}: SeatingMapProps) {
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef<{ mx: number; my: number; tx: number; ty: number } | null>(null);
  const touchStart = useRef<{
    centerX: number;
    centerY: number;
    distance: number;
    scale: number;
    x: number;
    y: number;
  } | null>(null);

  function getTouchDistance(touches: React.TouchEvent["touches"]): number {
    if (touches.length < 2) return 0;
    return Math.hypot(
      touches[1].clientX - touches[0].clientX,
      touches[1].clientY - touches[0].clientY
    );
  }

  function getTouchCenter(touches: React.TouchEvent["touches"]): { x: number; y: number } {
    if (touches.length === 0) return { x: 0, y: 0 };
    if (touches.length === 1) return { x: touches[0].clientX, y: touches[0].clientY };
    return {
      x: (touches[0].clientX + touches[1].clientX) / 2,
      y: (touches[0].clientY + touches[1].clientY) / 2,
    };
  }

  // ── Pan & zoom ────────────────────────────────────────────────────────────
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform((t) => ({
      ...t,
      scale: Math.min(4, Math.max(0.5, t.scale * delta)),
    }));
  }, []);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    panStart.current = { mx: e.clientX, my: e.clientY, tx: transform.x, ty: transform.y };
  }, [transform]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning || !panStart.current) return;
    setTransform((t) => ({
      ...t,
      x: panStart.current!.tx + (e.clientX - panStart.current!.mx),
      y: panStart.current!.ty + (e.clientY - panStart.current!.my),
    }));
  }, [isPanning]);

  const onMouseUp = useCallback(() => setIsPanning(false), []);

  // ── Touch pinch-zoom & pan ────────────────────────────────────────────────
  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        const center = getTouchCenter(e.touches);
        touchStart.current = {
          distance: getTouchDistance(e.touches),
          centerX: center.x,
          centerY: center.y,
          scale: transform.scale,
          x: transform.x,
          y: transform.y,
        };
      } else if (e.touches.length === 1) {
        setIsPanning(true);
        panStart.current = {
          mx: e.touches[0].clientX,
          my: e.touches[0].clientY,
          tx: transform.x,
          ty: transform.y,
        };
      }
    },
    [transform]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2 && touchStart.current) {
        e.preventDefault();
        const dist = getTouchDistance(e.touches);
        const center = getTouchCenter(e.touches);
        if (touchStart.current.distance > 0) {
          const scaleDelta = dist / touchStart.current.distance;
          const newScale = Math.min(
            4,
            Math.max(0.5, touchStart.current.scale * scaleDelta)
          );
          const dx = center.x - touchStart.current.centerX;
          const dy = center.y - touchStart.current.centerY;
          setTransform({
            scale: newScale,
            x: touchStart.current.x + dx,
            y: touchStart.current.y + dy,
          });
        }
      } else if (e.touches.length === 1 && isPanning && panStart.current) {
        setTransform((t) => ({
          ...t,
          x: panStart.current!.tx + (e.touches[0].clientX - panStart.current!.mx),
          y: panStart.current!.ty + (e.touches[0].clientY - panStart.current!.my),
        }));
      }
    },
    [isPanning]
  );

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length < 2) touchStart.current = null;
    if (e.touches.length === 0) {
      setIsPanning(false);
      panStart.current = null;
    }
  }, []);

  // ── Viewport culling for 15k seats ────────────────────────────────────────
  // Only render seats visible in current viewport (with margin)
  const visibleSeats = useMemo(() => {
    if (seats.length < 2000) return seats; // Skip culling for small venues

    const margin = 60;
    // Viewport in SVG coords derived from viewBox and current pan/zoom
    const vw = mapDims.width / transform.scale;
    const vh = mapDims.height / transform.scale;
    const ox = -transform.x / transform.scale;
    const oy = -transform.y / transform.scale;

    return seats.filter(
      (s) =>
        s.x >= ox - margin &&
        s.x <= ox + vw + margin &&
        s.y >= oy - margin &&
        s.y <= oy + vh + margin
    );
  }, [seats, transform, mapDims.width, mapDims.height]);

  return (
    <svg
      role="application"
      aria-label="Interactive event seating map"
      viewBox={`0 0 ${mapDims.width} ${mapDims.height}`}
      style={{
        width: "100%",
        height: "100%",
        cursor: isPanning ? "grabbing" : "grab",
        background: "transparent",
        userSelect: "none",
        touchAction: "none",
      }}
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <g transform={`translate(${transform.x},${transform.y}) scale(${transform.scale})`}>
        {visibleSeats.map((seat) => (
          <SeatCircle
            key={seat.id}
            seat={seat}
            isSelected={selectedIds.has(seat.id)}
            isFocused={focusedSeatId === seat.id}
            onSelect={onSeatSelect}
            onFocus={onSeatFocus}
          />
        ))}
      </g>
    </svg>
  );
}
