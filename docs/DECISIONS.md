# Technical Decisions & Trade-Offs

## 1. State Management: Zustand (Sorted Arrays)
- **Choice**: `zustand` (`src/store/useBreedStore.ts`) storing two arrays sorted by name: `breeds` and `groups`, plus sync status.
- **Rationale**:
  - Compared to Redux Toolkit, Zustand requires minimal boilerplate and supports selector subscriptions (`useBreedStore((s) => s.breeds)`).
  - Compared to React Context + Reducer, Zustand avoids provider-wide re-renders while a background sync updates its status (`isSyncing`, `syncError`).
  - **Why not a normalized `byId` + `ids` store?** It was the first version, but every consumer converted it straight back into arrays. With 283 flat records and no shared or nested entities, normalizing added code without a benefit: `breeds.find((b) => b.id === id)` on the details screen takes well under a millisecond. Synced breeds are merged by id and re-sorted (`upsertBreeds`); unchanged `BreedItem` objects keep their references, so memoized rows don't re-render.

## 2. Local Persistence: `expo-sqlite` (Hybrid Schema)
- **Choice**: `expo-sqlite` with a hybrid table (`id`, `name`, `group_id`, `coat_length`, `hypoallergenic`, `avg_weight_kg`, `payload_json`, `updated_at`) plus `groups` and `sync_meta`.
- **Rationale**:
  - Compared to `AsyncStorage`, SQLite handles transactional upserts cleanly (`withExclusiveTransactionAsync` with one prepared statement reused for all 283 rows), and avoids rewriting one large JSON blob on every single-breed refresh.
  - Compared to a fully normalized multi-table schema (separate tables for traits, coats, origins, and images), storing indexed top-level filter columns alongside `payload_json` keeps queries simple and prevents schema migrations if optional API subfields are missing or extended.

## 3. API Layer & 6-Page Merge Strategy
- **Choice**: Reusable Axios instance (`apiClient.ts`) + `Promise.allSettled` batching in `breedsApi.ts` + strict `unknown` type guards (`guards.ts`).
- **Rationale**:
  - Fetching all 6 pages simultaneously (`Promise.all`) risks rate-limiting and discards all data if 1 page fails. Fetching page 1 first to read `meta.pagination.last`, then batching remaining pages 2 at a time with `Promise.allSettled` and exponential backoff (`500ms`, `1000ms`, `2000ms` + jitter), lets us commit successful pages and surface a clear partial-failure banner while preserving existing cached breeds.
  - `getAllBreeds` only throws when page 1 fails. Otherwise the pages that loaded are saved and `lastSyncedAt` moves forward even when another page failed, so "Last synced" stays accurate and the error banner names the failed pages. Each sync step catches its own errors, so `isSyncing` is always reset at the end and a failed sync never blocks later ones.
  - Breeds whose group is missing (or when `/groups` fails on first launch) are listed under an **Other** section instead of being hidden.
  - Validating every `unknown` payload through runtime guards eliminates `any` and prevents missing/null fields (`other_names`, `origin`, `traits`, `images`) from crashing renderers.

## 4. Virtualized List Trade-Off: Payload Richness vs. Row Count
- **Explicit Trade-Off**:
  - 283 items is modest in raw row count, **but each breed record from Dog API v2 is unusually heavy**: it carries a full description, male/female weight & height ranges, origin metadata, coat details, 11 numeric traits, temperament arrays, reference links, and up to 9–10 image objects with nested attribution metadata.
  - Naive rendering (passing un-memoized inline transforms, loading full-size `large` images on list rows, or recomputing grouped sections on every keystroke) quickly spikes JS thread work and native image memory (`>150MB`).
  - **Mitigations implemented**:
    1. **Recycling list (`@shopify/flash-list` v2)**: because each row is heavy, the cost is in *creating* row views, not in the number of rows. FlashList reuses a small pool of row views instead of mounting new ones while scrolling. Sections are flattened into one array (`useBreedListRows`), with `stickyHeaderIndices` for the group headers and `getItemType` so headers and cards recycle in separate pools. Row-local state (the "image failed" flag) uses `useRecyclingState`, so a recycled row never shows the previous breed's state.
    2. **Image variant tiering (`imageCache.ts`)**: `BreedCard` loads **only `thumb`** with `recyclingKey={breed.id}` and `cachePolicy="disk"`, deferring `medium`/`large` until the user opens `BreedDetailsScreen`.
    3. **Light rows**: rows render only name, other names, a thumbnail and up to 3 chips. The nested traits, description and gallery data stay in the store and are only read on the details screen.
    4. **Stable references + `React.memo`**: `BreedCard` and `BreedSectionHeader` are memoized and backed by stable `BreedItem` references in the store's `breeds` array.
    5. **Debounced filtering & memoized rows**: search is debounced (`useDebouncedValue`, `200ms`), and filtering and grouping are memoized in `useBreedListRows`.

## 5. Image Caching & Size Limits
- **Choice**: Variant-tiered disk caching via `expo-image` (`cachePolicy="disk"`) with an `80 MB` disk budget (`EXPO_PUBLIC_IMAGE_CACHE_MAX_MB`) enforced on startup via `Paths.cache.size` and `Image.clearDiskCache()` (`src/utils/imageCache.ts`).
  - `thumb` — **prefetched for all 283 breeds** after every successful sync (`prefetchListThumbnails`), so the full list shows images offline, not just rows already scrolled past.
  - `medium` — the detail hero, cached when the user opens a breed ("upgrade on view").
  - `large` — gallery slides, cached only when swiped to.
  - If the cache exceeds its budget at startup it is cleared, and the list thumbnails are re-prefetched straight away, so the offline list stays complete.
- **Rationale**: Caching all ~9 `large` images per breed across 283 breeds (~2,500+ high-res photos) would exhaust device storage and RAM. Thumbnails are small enough to cache for every breed, and the larger variants are cached only when viewed. `expo-image` does not report its own disk cache size, so the app cache folder size is used as a conservative upper bound.

## 6. Navigation & Responsive Styling
- **Choice**: Standard `App.tsx` entry + `@react-navigation/native-stack`, split into `Routes.tsx` (container, theme, stack) and `MainStack.tsx` (screen list), with route names and `RootStackParamList` in `NavigationStrings.ts` + shared `commonStyles.ts` and `responsiveSize.tsx` (`textScale`, `moderateScale`, `moderateScaleVertical`, plus shared `isTablet` / `horizontalPadding` / `contentMaxWidth` layout constants).
- **Rationale**: Two screens don't need file-based routing; an explicit typed stack keeps routing predictable across prebuilt native `ios/` and `android/` targets, and scaling helpers keep typography and spacing proportional across small phones, standard phones, and tablets.

## 7. Error Boundaries: `react-error-boundary`
- **Choice**: `components/Common/ErrorBoundary.tsx` is a small function component that wraps `react-error-boundary` and renders the shared `StatusView` with a Try Again button. It is used around the app root, the breed list (reset re-runs the sync) and the detail tabs (keyed by tab, reset goes back to Overview).
- **Rationale**: React can only catch render errors in a class component; there is no hook for it. The library hides that class behind a function-component API, so the codebase stays function components only.

## 8. Code Organization & Accessibility
- **Feature folders**: `components/Common` (reusable pieces: `ChipButton`, `SegmentedControl`, `SectionCard`, `InfoRow`, `HighlightedText` for badges and tags, `PrimaryButton`, `StatusView`, `ErrorBoundary`), `components/BreedList` and `components/BreedDetails`. Screens only compose these components.
- **Single sources of truth**: user-facing copy in `constants/strings.ts`, route names in `navigation/NavigationStrings.ts`, trait labels in `constants/traits.ts`, filter options and pure filter and grouping logic in `utils/breedFilters.ts`.
- **Accessibility**: rows, chips, tabs, segmented controls, trait bars (as `progressbar` with values), the sync banner (`alert`, polite live region) and gallery images all have screen-reader roles, labels and states.
