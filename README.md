# Tripare Dog Breed Explorer

An offline-first React Native (Expo + TypeScript) mobile application for exploring all 283 dog breeds from [Dog API v2](https://dogapi.dog/docs/api-v2), built with SQLite persistence, a Zustand store, resilient 6-page sync, multi-select filtering, and light/dark responsive UI.

## Quick Start

```bash
npm install
cp .env.example .env
npm run ios         # or: npm run android
```

`npm run ios` / `npm run android` run `expo run:*`, which generates the native `ios/` and `android/` projects on first run (Continuous Native Generation), so no separate prebuild step is needed.

### Verification Commands

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint (no-explicit-any enforced)
```

---

## Architecture Overview

Tripare Dog Breed Explorer follows an **offline-first, cache-first** architecture. On startup, the app hydrates breed and group records from a local SQLite database (`tripare_dogs.db`) into a Zustand store (`useBreedStore`) so the 283-breed list is interactive immediately—even with zero connectivity.

In the background, a `NetInfo` listener (`useNetworkSync`) monitors connectivity. When online and the cache is empty, stale (`> 1 hour`), or previously failed, the API layer fetches `/groups` and `/breeds` (`48` records/page across `6` pages, batched 2 pages at a time via `Promise.allSettled`) using a reusable Axios client with exponential backoff retry (`500ms → 1000ms → 2000ms` + jitter). Every `unknown` API response is validated through runtime type guards (`src/api/guards.ts`) before being committed to SQLite and merged into Zustand.

On the UI side, `BreedListScreen` renders breeds grouped by breed group in a `FlashList` with sticky group headers with debounced search (`200ms`), multi-select filters (`FilterModal`), and `SyncStatusBanner` freshness/offline indicators. Opening `BreedDetailsScreen` reads instantly from the cached store while silently refreshing `/breeds/:id` in the background, displaying **Overview**, visual **Traits** scales (11 numeric traits + temperament pills), and a swipeable **Gallery** that surfaces author, license, and source attribution.

```mermaid
flowchart LR
  API["Dog API v2\n(/breeds 6 pages, /groups, /breeds/:id)"] -->|Axios + Exponential Backoff| Guards["Runtime Type Guards\n(unknown -> validated DTOs)"]
  Guards -->|Exclusive SQLite Transaction| SQLite["SQLite Cache\n(groups, breeds, sync_meta)"]
  SQLite -->|Instant Cold-Start Hydration| Zustand["Zustand Store\n(breeds, groups)"]
  NetInfo["NetInfo Reconnect Listener"] -->|Auto-Sync when Online| API
  Zustand --> List["BreedListScreen\n(FlashList + Multi-Select Filters)"]
  Zustand --> Detail["BreedDetailsScreen\n(Overview | Traits | Gallery)"]
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full details.

### How data loads

```mermaid
flowchart TD
  A[App opens] --> B[Show saved breeds from the phone]
  B --> C{Is the internet on?}
  C -- No --> D[Offline banner, keep saved data]
  C -- Yes --> E{Data missing or old?}
  E -- No --> F[Do nothing, saved data is fine]
  E -- Yes --> G[Download all 283 breeds]
  G --> H[Save to phone, list updates on screen]
```

"Old" means older than 1 hour, or the last update failed. When the internet comes back, the app checks again.

---

## Key Technical Decisions

- **State Management (`Zustand`)**: Chosen over Redux Toolkit and Context+Reducer for zero boilerplate and selector subscriptions. Breeds and groups are kept as two name-sorted arrays rather than a normalized `byId` + `ids` map: with 283 flat records the details lookup (`breeds.find`) is instant, and the simpler shape is easier to read and merge.
- **Local Persistence (`expo-sqlite` Hybrid Schema)**: Chosen over `AsyncStorage` for transactional upserts. Stores indexed query columns (`id`, `name`, `group_id`, `coat_length`, `hypoallergenic`, `avg_weight_kg`) alongside `payload_json` for nested `traits`, `origin`, and `images`.
- **Offline Sync & Partial Failure Strategy**: Page 1 discovers `totalPages`, and pages 2–6 run in controlled batches via `Promise.allSettled`. If any page fails after retries, successful pages are still upserted into SQLite without wiping existing cached breeds, and `SyncStatusBanner` displays an actionable retry banner.
- **Image Caching & Row Payload Trade-Off**: After each sync, the `thumb` image of every breed is prefetched to disk so the whole list has images offline. `medium` (detail hero) and `large` (gallery) are cached only when viewed. The disk cache is bounded by an `80 MB` limit, and list thumbnails are re-prefetched after a trim (`src/utils/imageCache.ts`).

See [docs/DECISIONS.md](docs/DECISIONS.md) for the complete rationale, including the explicit analysis of **row payload richness vs. row count (283 heavy records)**.

---

## Performance Report

- **Bundle Size (`expo export` with Hermes)**:
  - **Android**: `2.50 MB` Hermes bytecode (`.hbc`)
  - **iOS**: `2.50 MB` Hermes bytecode (`.hbc`)
- **Memory Usage (`adb shell dumpsys meminfo` on `Pixel_10_Pro`)**:
  - `121,156 KB` (**`118.3 MB`** `TOTAL PSS`) after initial load & scroll (`< 150 MB` target)
  - `279,068 KB` (`272.5 MB` peak `TOTAL PSS`) during rapid unthrottled debug scrolling with Metro dev tools attached
- **Frame Timing (`adb shell dumpsys gfxinfo`, 257 frames)**:
  - `50th percentile`: `26ms` | `90th percentile`: `48ms` | `95th percentile`: `69ms` (debug emulator)

See [docs/PERFORMANCE.md](docs/PERFORMANCE.md) for the full breakdown.

---

## Screenshots

| Breed List (Light) | Breed List (Dark) | Filters Applied |
| :---: | :---: | :---: |
| ![Breed List Light](docs/screenshots/breed-list-light.png) | ![Breed List Dark](docs/screenshots/breed-list-dark.png) | ![Filters Applied](docs/screenshots/filters-applied.png) |

| Breed Details (Traits) | Breed Details (Gallery + Attribution) | Offline Banner |
| :---: | :---: | :---: |
| ![Breed Details Traits](docs/screenshots/breed-details-traits.png) | ![Breed Details Gallery](docs/screenshots/breed-details-gallery.png) | ![Offline Banner](docs/screenshots/offline-banner.png) |
