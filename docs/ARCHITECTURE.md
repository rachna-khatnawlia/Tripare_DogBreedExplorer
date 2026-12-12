# Architecture Overview

Tripare Dog Breed Explorer is an offline-first React Native (Expo SDK 58 + TypeScript) mobile application designed to browse, search, filter, and inspect all 283 breeds from Dog API v2 reliably even under flaky or disconnected network conditions.

## System Layers

1. **API & Validation Layer (`src/api/`, `src/constants/endpoints.ts`)**
   - `apiClient.ts` wraps a reusable Axios instance (`API_BASE_URL` from `.env`) with exponential backoff + jitter (`500ms`, `1000ms`, `2000ms`) for network errors, `429`, and `5xx` responses.
   - `guards.ts` validates all `unknown` API payloads with runtime type guards (`no any`), dropping malformed entries and preserving partial attributes safely.
   - `breedsApi.ts` fetches page 1 (`48/page`) to discover `totalPages` (`6`), then fetches remaining pages in batches of 2 using `Promise.allSettled` so partial failures still return successfully loaded breeds.

2. **Offline Persistence Layer (`src/db/`)**
   - `schema.ts` and `breedDb.ts` manage a local SQLite database (`tripare_dogs.db`, WAL mode) with three tables: `groups`, `breeds`, and `sync_meta`.
   - `breeds` uses a **hybrid schema**: indexed query columns (`id`, `name`, `group_id`, `coat_length`, `hypoallergenic`, `avg_weight_kg`) alongside `payload_json` for nested `traits`, `origin`, `coat`, and `images`.
   - Upserts run inside exclusive transactions (`withExclusiveTransactionAsync`), preserving previously cached breeds if a sync partially fails.

3. **State & Sync Layer (`src/store/useBreedStore.ts`, `src/hooks/useNetworkSync.ts`)**
   - `useBreedStore` holds `breeds` and `groups` (arrays sorted by name) and sync status (`hydrated`, `isSyncing`, `isOffline`, `lastSyncedAt`, `syncError`).
   - `useNetworkSync` (called once in `App.tsx`) runs three steps: hydrate from SQLite, trim the image cache, then subscribe to `@react-native-community/netinfo`. The listener fires once on subscribe and again on every connectivity change; whenever the device is online and the cache is empty, stale (`> 1 hour`), or the last sync failed, it starts a background sync. `syncFromApi` ignores calls while a sync is already running.

4. **UI, Image Caching & Error Boundaries (`src/screens/`, `src/components/`, `src/utils/`)**
   - `App.tsx` renders `navigation/Routes.tsx`, which sets up the `NavigationContainer` (light/dark theme) and native stack. Screens are registered in `navigation/MainStack.tsx`; route names, `RootStackParamList` and the `ScreenProps<'...'>` helper live in `navigation/NavigationStrings.ts`.
   - `BreedListScreen` renders a `FlashList` built by `useBreedListRows` (search + filters + grouping, with sticky group headers and an "Other" section for ungrouped breeds).
   - `BreedDetailsScreen` composes `BreedHero`, `DetailTabBar` and one of `OverviewTab` / `TraitsTab` / `BreedGallery`.
   - `imageCache.ts` prefetches every list `thumb` after a sync, upgrades to `medium`/`large` on the Detail & Gallery screens, and enforces an `80 MB` disk cache ceiling via `expo-image` and `expo-file-system`.
   - `ErrorBoundary.tsx` (a function component built on `react-error-boundary`) wraps the app root, the breed list, and the detail tabs, so a render error shows a `StatusView` with a Try Again button instead of a blank screen.

## Data Flow

```mermaid
flowchart LR
  API["Dog API v2\n/breeds (6 pages) & /groups"] -->|Axios + Backoff Retry| Guards["Runtime Type Guards\n(unknown -> BreedItem[])"]
  Guards -->|Upsert Transaction| SQLite["SQLite (tripare_dogs.db)\ngroups | breeds | sync_meta"]
  SQLite -->|Cold-Start Hydration < 1s| Store["Zustand Store\nbreeds & groups"]
  NetInfo["NetInfo Listener"] -->|Reconnect / Stale| API
  Store -->|useBreedListRows| ListUI["BreedListScreen\n(FlashList + FilterModal)"]
  Store -->|O(1) Lookup + Detail Refresh| DetailUI["BreedDetailsScreen\n(Overview | Traits | Gallery)"]
  ImageCache["Image Cache Policy\nthumb prefetched for all breeds\nmedium/large cached on view"] --> ListUI
  ImageCache --> DetailUI
```

## Folder Structure

```
src/
├── api/              # Axios client with retry, endpoint calls, runtime type guards
├── db/               # SQLite schema + read/write helpers
├── store/            # Zustand store (breeds/groups arrays, sync actions)
├── hooks/            # useNetworkSync, useBreedListRows, useDebouncedValue, theme hooks
├── navigation/       # Routes (container + stack), MainStack (screens), NavigationStrings (names + param types)
├── screens/          # BreedListScreen, BreedDetailsScreen (composition only)
├── components/
│   ├── Common/       # ChipButton, SegmentedControl, SectionCard, InfoRow, HighlightedText, PrimaryButton, StatusView, ErrorBoundary
│   ├── BreedList/    # BreedCard, BreedSectionHeader, GroupChipsRow, FilterModal, SyncStatusBanner
│   └── BreedDetails/ # BreedHero, DetailTabBar, OverviewTab, TraitsTab, TraitScaleBar, BreedGallery
├── constants/        # endpoints, strings (UI copy), traits, theme colors
├── styles/           # commonStyles, responsiveSize (scaling + layout breakpoints)
├── types/            # API + filter types
└── utils/            # breedFilters (pure filter/grouping logic), imageCache
```
