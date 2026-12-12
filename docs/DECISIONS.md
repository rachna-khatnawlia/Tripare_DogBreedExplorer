# Technical Decisions

## 1. State: Zustand
- Less code than Redux Toolkit, and no Provider needed.
- Screens pick only the values they need, so they don't re-render on every store change (better than Context).
- Breeds and groups are kept as simple arrays sorted by name. With 283 breeds, finding one by id is instant.

## 2. Database: SQLite (`expo-sqlite`)
- Saves all 283 breeds in one transaction. AsyncStorage would mean rewriting one big JSON string every time.
- The `breeds` table has a few columns (id, name, group, coat, etc.) plus the full breed as JSON, so the API's nested data doesn't need many tables.

## 3. API and the 6 pages
- Page 1 first (it tells us how many pages there are), then the other pages 2 at a time.
- Failed requests are retried with a growing wait (500 ms, 1 s, 2 s).
- `Promise.allSettled` is used so one failed page doesn't lose the others. The banner says which pages failed.
- Breeds without a group go into an "Other" section so nothing is hidden.

## 4. List performance: heavy rows, not many rows
283 rows is not a lot. The problem is that each breed is heavy: description, weights, heights, origin, 11 traits, temperament and up to 9 images.

What the app does about it:
- **FlashList** reuses row views while scrolling instead of creating new ones.
- **Light rows:** a row only shows the name, a small thumbnail and a few tags. Traits, description and gallery are only used on the details screen.
- **Thumbnails only** in the list, never the big images.
- **Memoized rows** (`React.memo`) and **debounced search** (200 ms) to avoid extra work while typing.

## 5. Images
- Thumbnails for all breeds are downloaded after each sync, so the list has images offline.
- The medium and large images are only cached when the user opens them.
- The image cache is limited to 80 MB. If it gets bigger, it is cleared and the thumbnails are downloaded again.

## 6. Navigation
- React Navigation native stack. Two screens don't need file-based routing.
- `Routes.tsx` sets up the navigator, `MainStack.tsx` lists the screens, `NavigationStrings.ts` has the screen names and their params.

## 7. Error boundaries
- React can only catch render errors with a class component. `react-error-boundary` wraps that, so the app code stays functional components.
