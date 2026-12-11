// All user-facing copy lives here so screens stay readable and wording is easy to change.
const Strings = {
  // Breed list
  LIST_TITLE: "Dog Breeds",
  SEARCH_PLACEHOLDER: "Search breed or other name...",
  FILTERS: "Filters",
  ALL: "All",
  LOADING_BREEDS: "Loading breeds...",
  NO_BREEDS_FOUND: "No breeds found",
  RESET_FILTERS: "Reset Filters",
  OTHER_GROUP: "Other",
  LIST_ERROR_TITLE: "Could not render breed list",
  showingCount: (shown: number, total: number) => `Showing ${shown} of ${total}`,

  // Sync status
  SYNCING: "Syncing breeds...",
  NOT_SYNCED: "Not synced yet",
  OFFLINE_BANNER: "Offline mode — showing cached breeds.",
  OFFLINE_SYNC_SKIPPED: "Offline — showing cached breeds.",
  SYNC_GROUPS_FAILED: "groups failed",
  SYNC_BREEDS_FAILED: "breeds sync failed",
  RETRY: "Retry",
  syncingPage: (loaded: number, total: number) =>
    `Syncing page ${loaded}/${total}...`,
  syncPagesFailed: (pages: number[]) => `page(s) ${pages?.join(", ")} failed`,
  partialSyncError: (errors: string[]) =>
    `Partial sync (${errors?.join("; ")}). Showing cached data.`,

  // Filter modal
  FILTER_TITLE: "Filter Breeds",
  CLOSE: "Close",
  BREED_GROUP: "Breed Group",
  SIZE_BAND: "Size Band",
  COAT_LENGTH: "Coat Length",
  HYPOALLERGENIC: "Hypoallergenic",
  MIN_TRAIT_SCORES: "Minimum Trait Scores",
  RESET: "Reset",
  APPLY_FILTERS: "Apply Filters",

  // Breed details
  DETAILS_TITLE: "Breed Details",
  BACK_TITLE: "Breeds",
  LOADING_DETAILS: "Loading breed details...",
  BREED_LOAD_FAILED: "Could not load breed",
  BREED_NOT_CACHED: "Breed not found in cache",
  TAB_ERROR_TITLE: "Could not display this tab",
  ABOUT: "About",
  NO_DESCRIPTION: "No description available.",
  SIZE_AND_LIFESPAN: "Size & Lifespan",
  ORIGIN_AND_NAMES: "Origin & Names",
  COAT_AND_CLUBS: "Coat & Kennel Clubs",
  KENNEL_CLUBS: "Recognizing Kennel Clubs",
  TEMPERAMENT: "Temperament",
  DAILY_ACTIVITY: "Daily Activity",
  CARE_RATINGS: "Behavioral & Care Ratings",
  NOT_SPECIFIED: "Not specified",
  UNKNOWN: "Unknown",
  NONE: "None",
  VARIOUS: "Various",

  // Gallery
  PHOTO_GALLERY: "Photo Gallery",
  IMAGE_UNAVAILABLE: "Image unavailable",
  IMAGE_ATTRIBUTION: "Image Attribution",
  AUTHOR: "Author",
  LICENSE: "License",
  SOURCE: "Source",
  DEFAULT_SOURCE: "Dog API v2",
  noGalleryImages: (breedName: string) =>
    `No gallery images available for ${breedName}.`,

  // App-level
  APP_ERROR_TITLE: "Application Error",
  APP_ERROR_MESSAGE: "An unexpected navigation error occurred.",
  GENERIC_ERROR_TITLE: "Something went wrong",
  TRY_AGAIN: "Try Again",
} as const;

export default Strings;
