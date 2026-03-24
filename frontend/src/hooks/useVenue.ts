import { useState, useEffect } from "react";
import type { Venue, FlatSeat } from "../types/venue";

interface UseVenueResult {
  venue: Venue | null;
  flatSeats: FlatSeat[];
  loading: boolean;
  error: string | null;
}

export function useVenue(url: string): UseVenueResult {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [flatSeats, setFlatSeats] = useState<FlatSeat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(url)
      .then(async (r) => {
        if (!r.ok) {
          throw new Error(`HTTP ${r.status} ${r.statusText}`);
        }
        return r.json() as Promise<Venue>;
      })
      .then((data) => {
        if (cancelled) return;
        // Flatten seats for O(1) lookup and virtualisation
        const flat: FlatSeat[] = [];
        for (const section of data.sections) {
          for (const row of section.rows) {
            for (const seat of row.seats) {
              flat.push({
                ...seat,
                sectionId: section.id,
                sectionLabel: section.label,
                rowIndex: row.index,
              });
            }
          }
        }
        setVenue(data);
        setFlatSeats(flat);
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setVenue(null);
        setFlatSeats([]);
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return { venue, flatSeats, loading, error };
}
