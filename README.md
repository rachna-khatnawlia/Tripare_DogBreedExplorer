# Tripare Dog Breed Explorer

A React Native (Expo + TypeScript) app to browse all 283 dog breeds from [Dog API v2](https://dogapi.dog/docs/api-v2). It works offline after the first load.

## Quick Start

```bash
npm install
cp .env.example .env
npm run ios         # or: npm run android
```

The first run creates the native `ios/` / `android/` folders automatically.

---

## Architecture Overview

The app is offline-first. When it opens, it shows the breeds saved on the phone (SQLite) straight away, so the list works even without internet.

In the background it checks the network. If the phone is online and the saved data is missing, older than 1 hour, or the last update failed, it downloads the breeds again (6 pages of 48), saves them to SQLite and updates the screen. Failed requests are retried a few times. If some pages still fail, the rest are kept and a banner shows the error.

The list screen has search, filters and breeds grouped by breed group. The details screen has three tabs: Overview, Traits and Gallery.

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

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## Key Technical Decisions

- **State: Zustand.** Very little setup compared to Redux, and screens only re-render for the data they use.
- **Database: SQLite (`expo-sqlite`).** Better than AsyncStorage for 283 records: saves everything in one transaction, and the data survives app restarts.
- **Offline sync:** show saved data first, update in the background when online, keep old data if an update fails.
- **Images:** small thumbnails are saved for every breed so the list has images offline. Bigger images are only saved when opened. The image cache is limited to 80 MB.

More detail: [docs/DECISIONS.md](docs/DECISIONS.md)

---

## Performance Report

Measured on an Android emulator (debug build):

- **Bundle size:** about 2.5 MB (Hermes, Android and iOS)
- **Memory:** about 118 MB after loading and scrolling the list (target is under 150 MB)
- **Frame time while scrolling:** 26 ms median (debug build, so slower than a release build)

More detail: [docs/PERFORMANCE.md](docs/PERFORMANCE.md)

---

## Screenshots

| Breed List (Light) | Breed List (Dark) | Filters Applied |
| :---: | :---: | :---: |
| ![Breed List Light](docs/screenshots/breed-list-light.png) | ![Breed List Dark](docs/screenshots/breed-list-dark.png) | ![Filters Applied](docs/screenshots/filters-applied.png) |

| Breed Details (Traits) | Breed Details (Gallery) | Offline Banner |
| :---: | :---: | :---: |
| ![Breed Details Traits](docs/screenshots/breed-details-traits.png) | ![Breed Details Gallery](docs/screenshots/breed-details-gallery.png) | ![Offline Banner](docs/screenshots/offline-banner.png) |
