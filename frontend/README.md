# Event Seating Map — React + TypeScript Take-Home

An interactive seating map for large venues (15,000+ seats) built with React 18, TypeScript strict mode, and Vite.

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`.

## Architecture & Trade-offs

### Performance: SVG + Viewport Culling
The map renders seats as SVG `<circle>` elements. For venues with 15,000+ seats, a naive render of all circles would drop well below 60 fps. The solution uses **viewport culling** — only seats visible within the current pan/zoom viewport (plus a margin buffer) are rendered to the DOM. As the user pans, React re-renders only the visible slice. Each `SeatCircle` is wrapped in `React.memo` to prevent unnecessary re-renders when sibling state changes.

I chose SVG over Canvas because SVG gives us free accessibility (focusable elements, `aria-*` attributes, keyboard events) and crisp rendering at any zoom level. The trade-off is that Canvas would handle even larger datasets more efficiently; for 100,000+ seats, switching the hot path to a Canvas overlay with a separate accessibility layer would be the right call.

### State & Persistence
Selection state lives in a `useSeating` hook using `useState`. On every change the selected IDs are serialised to `localStorage`, so selection survives page reload. The hook enforces the 8-seat maximum and provides a stable `toggleSeat` callback via `useCallback`.

### Accessibility
- Every seat `<circle>` has `role="button"`, `aria-label` (section / row / status / selected state), and `aria-pressed`.
- Keyboard: `Enter` and `Space` toggle selection; seats are `tabIndex={0}` when interactive.
- Focus outline via `stroke` on the SVG element.
- Live region (`aria-live="polite"`) on the seat counter announces selection changes to screen readers.

### Incomplete / TODOs
- Pinch-to-zoom and single-finger pan are implemented for mobile touch.
- No end-to-end tests; unit tests for `useSeating` hook are a natural next step with Vitest + React Testing Library.
- "Find N adjacent seats" stretch goal not implemented.
- WebSocket live seat status updates not implemented.

## Running Tests

```bash
pnpm test
```

(Vitest is configured; test files go in `src/**/*.test.tsx`.)
