// Light and dark color palettes used by useTheme()

export const Colors = {
  light: {
    text: "#111827",
    background: "#F7F8FA",
    backgroundElement: "#EEF0F4",
    backgroundSelected: "#E2E6EE",
    textSecondary: "#5A6270",
    card: "#FFFFFF",
    border: "#E2E6ED",
    primary: "#2563EB",
    primaryText: "#FFFFFF",
    primarySoft: "#EBF2FF",
    warning: "#9A5B00",
    warningBg: "#FFF4E5",
    error: "#B91C1C",
    errorBg: "#FEE2E2",
    success: "#166534",
    successBg: "#DCFCE7",
    badgeBg: "#F1F5F9",
  },
  dark: {
    text: "#F3F4F6",
    background: "#0D1117",
    backgroundElement: "#1B212B",
    backgroundSelected: "#27303F",
    textSecondary: "#9CA3AF",
    card: "#161B22",
    border: "#2D3542",
    primary: "#60A5FA",
    primaryText: "#0B1220",
    primarySoft: "#1E2D45",
    warning: "#FBBF24",
    warningBg: "#36270A",
    error: "#FCA5A5",
    errorBg: "#3D1518",
    success: "#86EFAC",
    successBg: "#123320",
    badgeBg: "#222A36",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
