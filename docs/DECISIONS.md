# Technical Decisions & Trade-Offs

## 1. State Management: Zustand (Normalized Cache)
- **Choice**: `zustand` (`src/store/useBreedStore.ts`) storing normalized dictionaries (`breedsById`, `groupsById`) and ordered ID arrays (`breedIds`, `groupIds`).
- **Rationale**:
  - Compared to Redux Toolkit, Zustand requires minimal boilerplate while supporting atomic selector subscriptions (`useBreedStore((s) => s.breedsById[id])`). When a single breed is refreshed on the details screen, only that breed's object reference changes and the sorted `breedIds` array is reused unless the name changed (`mergeBreeds`), so memoized list rows for other breeds don't re-render.
  - Compared to React Context + Reducer, Zustand avoids provider-wide re-renders during background page progress updates (`syncProgress`).
  - Normalized lookup makes `BreedDetailsScreen` O(1) for cached breeds and simplifies merging partial sync batches (`breedsById[item.id] = item`).

## 2. Local Persistence: `expo-sqlite` (Hybrid Schema)
- **Choice**: `expo-sqlite` with a hybrid table (`id`, `name`, `group_id`, `coat_length`, `hypoallergenic`, `avg_weight_kg`, `payload_json`, `updated_at`) plus `groups` and `sync_meta`.
- **Rationale**:
  - Compared to `AsyncStorage`, SQLite handles transactional upserts cleanly (`withExclusiveTransactionAsync` with one prepared statement reused for all 283 rows), scales cleanly to single-row lookups (`getCachedBreedById`), and avoids rewriting one large JSON blob on every single-breed refresh.
  - Compared to a fully normalized multi-table schema (separate tables for traits, coats, origins, and images), storing indexed top-level filter columns alongside `payload_json` keeps queries simple and prevents schema migrations if optional API subfields are missing or extended.

## 3. API Layer & 6-Page Merge Strategy
- **Choice**: Reusable Axios instance (`apiClient.ts`) + `Promise.allSettled` batching in `breedsApi.ts` + strict `unknown` type guards (`guards.ts`).
- **Rationale**:
  - Fetching all 6 pages simultaneously (`Promise.all`) risks rate-limiting and discards all data if 1 page fails. Fetching page 1 first to read `meta.pagination.last`, then batching remaining pages 2 at a time with `Promise.allSettled` and exponential backoff (`500ms`, `1000ms`, `2000ms` + jitter), lets us commit successful pages and surface a clear partial-failure banner while preserving existing cached breeds.
  - If any breeds were saved, `lastSyncedAt` moves forward even when one page failed, so "Last synced" stays accurate and the error banner explains which pages are stale. `syncFromApi` releases its `isSyncing` lock in a `finally` block, so a failed metadata write can never block later syncs.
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
    4. **Stable references + `React.memo`**: `BreedCard` and `BreedSectionHeader` are memoized and backed by stable `BreedItem` references in `breedsById`.
    5. **Debounced filtering & memoized rows**: search is debounced (`useDebouncedValue`, `200ms`), and filtering and grouping are memoized in `useBreedListRows`.

## 5. Image Caching & Size Limits
- **Choice**: Variant-tiered disk caching via `expo-image` (`cachePolicy="disk"`) with an `80 MB` disk budget (`EXPO_PUBLIC_IMAGE_CACHE_MAX_MB`) enforced on startup via `Paths.cache.size` and `Image.clearDiskCache()` (`src/utils/imageCache.ts`).
  - `thumb` — **prefetched for all 283 breeds** after every successful sync (`prefetchListThumbnails`), so the full list shows images offline, not just rows already scrolled past.
  - `medium` — the detail hero, cached when the user opens a breed ("upgrade on view").
  - `large` — gallery slides, cached only when swiped to.
  - If the cache exceeds its budget at startup it is cleared, and the list thumbnails are re-prefetched straight away (when online), so the offline list stays complete.
- **Rationale**: Caching all ~9 `large` images per breed across 283 breeds (~2,500+ high-res photos) would exhaust device storage and RAM. Thumbnails are small enough to cache for every breed, and the larger variants are cached only when viewed. `expo-image` does not report its own disk cache size, so the app cache folder size is used as a conservative upper bound.

## 6. Navigation & Responsive Styling
- **Choice**: Standard `App.tsx` entry + `@react-navigation/native-stack` (`RootStackParamList`, route names in `NavigationStrings`) + shared `commonStyles.ts` and `responsiveSize.tsx` (`textScale`, `moderateScale`, `moderateScaleVertical`, plus shared `isTablet` / `horizontalPadding` / `contentMaxWidth` layout constants).
- **Rationale**: Explicit typed stack navigation keeps routing predictable across prebuilt native `ios/` and `android/` targets, and scaling helpers keep typography and spacing proportional across small phones, standard phones, and tablets.

## 7. Code Organization & Accessibility
- **Feature folders**: `components/Common` (reusable building blocks: `ChipButton`, `SegmentedControl`, `SectionCard`, `InfoRow`, `PrimaryButton`, `StatusView`, `ErrorBoundary`), `components/BreedList` and `components/BreedDetails`. Screens only compose these components.
- **Single sources of truth**: user-facing copy in `constants/strings.ts`, route names in `navigation/NavigationStrings.ts`, trait labels in `constants/traits.ts`, filter options and pure filter and grouping logic in `utils/breedFilters.ts`.
- **Accessibility**: rows, chips, tabs, segmented controls, trait bars (as `progressbar` with values), the sync banner (`alert`, polite live region) and gallery images all have screen-reader roles, labels and states.
