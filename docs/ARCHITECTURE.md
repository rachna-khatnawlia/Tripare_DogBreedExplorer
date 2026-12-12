# Architecture

The app shows breeds saved on the phone first, and updates them from the internet in the background.

## Data flow

```mermaid
flowchart TD
  API[Dog API] --> DB[SQLite on the phone]
  DB --> Store[Zustand store]
  Store --> List[List screen]
  Store --> Details[Details screen]
```

## Main parts

- **API** (`src/api`): gets breeds and groups, retries if a request fails.
- **Database** (`src/db`): saves breeds, groups and the last sync time.
- **Store** (`src/store`): holds the data the screens show.
- **Sync** (`src/hooks/useNetworkSync.ts`): loads saved data on start, updates when online.
- **Screens** (`src/screens`): list screen and details screen.

## Folders

```
src/
├── api/
├── db/
├── store/
├── hooks/
├── navigation/
├── screens/
├── components/
├── constants/
├── styles/
├── types/
└── utils/
```
