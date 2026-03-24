export function Legend() {
  const items = [
    { color: "#22c55e", label: "Available" },
    { color: "#f59e0b", label: "Reserved" },
    { color: "#ef4444", label: "Sold" },
    { color: "#a855f7", label: "Held" },
    { color: "#3b82f6", label: "Selected" },
  ];

  return (
    <div className="legend" role="list" aria-label="Seat status legend">
      {items.map((item) => (
        <div key={item.label} className="legend-item" role="listitem">
          <span
            className="legend-dot"
            style={{ background: item.color }}
            aria-hidden="true"
          />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
