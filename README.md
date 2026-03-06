# fr24-enhanced

Browser extension for improving Flightradar24 airport boards.

The extension injects a small filter bar into the airport flight list on `flightradar24.com` and adds a popup UI for managing filter state. It captures FR24's `airport.json` schedule response, builds an aircraft index from it, and uses that data to hide or show rows in the board.

## What it does

- Adds an inline filter bar to the airport board.
- Filters flights by aircraft type.
- Filters flights by haul mode:
  - `short`: non-widebody aircraft
  - `long`: widebody aircraft
- Persists filter preferences in extension storage.
- Lets you manage filters from the popup, including manual aircraft code entry.
- Supports widebody override lists for cases where the built-in classification is not enough.
- Stores the last captured `airport.json` payload for debugging.

## Current behavior and scope

- The content script runs on `https://flightradar24.com/*` and `https://www.flightradar24.com/*`.
- Filtering is currently built around the airport schedule board DOM and the `https://api.flightradar24.com/common/v1/airport.json` response shape.
- Aircraft haul is inferred from aircraft type, not route distance:
  - widebody => `long`
  - non-widebody => `short`
- Filtering only becomes active when at least one filter is selected (`aircraftTypes` or a non-`any` haul mode).
- If FR24 changes DOM selectors, CSS classes, or the airport JSON structure, the extension may need updates.

## Development

### Prerequisites

- Node.js 20+
- `pnpm`

### Install dependencies

```bash
pnpm install
```

### Start development build

```bash
pnpm dev
```

Load the unpacked extension from:

```text
build/chrome-mv3-dev
```

Then open an airport page on Flightradar24. The popup and in-page filter bar should reflect the last captured `airport.json` response. If no capture is available yet, open or refresh an airport board page first.

## Scripts

```bash
pnpm dev
pnpm build
pnpm package
pnpm test
pnpm typecheck
pnpm format
pnpm format:check
```

## Project structure

- `src/content.ts`: content script entrypoint
- `src/content/`: DOM integration, airport JSON capture, and injected filter UI
- `src/popup.tsx`: popup entrypoint
- `src/popup/`: popup React UI for managing filters and inspecting captured data
- `src/lib/`: storage helpers, filter-state logic, aircraft indexing, and row filtering
- `src/shared/`: shared constants and small utilities

## Testing

Unit tests cover:

- filter state normalization
- airport JSON indexing
- row filtering behavior

Run them with:

```bash
pnpm test
```

## Build and package

Create a production build:

```bash
pnpm build
```

Create a packaged zip:

```bash
pnpm package
```

The repository also includes a GitHub Actions workflow at `.github/workflows/submit.yml` that builds, packages, and submits the Chrome artifact with Plasmo BPP.
