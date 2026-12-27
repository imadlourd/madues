import { StyleSheet } from "react-native-unistyles";

const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 48 } as const;

const radius = { sm: 9, md: 12, lg: 14, xl: 22, pill: 999 } as const;

const curve = "continuous" as const;

const size = {
  touch: 44,
  chip: 40,
  field: 50,
  button: 56,
  row: 64,
  tileSm: 32,
  tileMd: 40,
  tileLg: 56,
  dayCell: 46,
  todayDot: 34,
  badge: 18,
  ringWidth: 6,
  ringHeight: 20,
  stepper: 4,
  icon: 20,
  bar: 8,
  swipeAction: 88,
} as const;

const SANS = "IBMPlexSans";
const CONDENSED = "IBMPlexSansCondensed";

const text = {
  display: { fontFamily: CONDENSED, fontSize: 60, lineHeight: 68, fontWeight: "600", letterSpacing: -1 },
  title: { fontFamily: CONDENSED, fontSize: 26, lineHeight: 32, fontWeight: "600", letterSpacing: -0.2 },
  figure: { fontFamily: CONDENSED, fontSize: 30, lineHeight: 36, fontWeight: "600", letterSpacing: -0.3 },
  heading: { fontFamily: SANS, fontSize: 19, lineHeight: 24, fontWeight: "600", letterSpacing: 0 },
  body: { fontFamily: SANS, fontSize: 16, lineHeight: 22, fontWeight: "400", letterSpacing: 0 },
  strong: { fontFamily: SANS, fontSize: 16, lineHeight: 22, fontWeight: "600", letterSpacing: 0 },
  label: { fontFamily: SANS, fontSize: 14, lineHeight: 20, fontWeight: "400", letterSpacing: 0 },
  caption: { fontFamily: SANS, fontSize: 13, lineHeight: 16, fontWeight: "400", letterSpacing: 0 },
  badge: { fontFamily: SANS, fontSize: 11, lineHeight: 14, fontWeight: "600", letterSpacing: 0 },
} as const;

const shared = { space, radius, curve, size, text } as const;

const light = {
  ...shared,
  colors: {
    background: "#EDEFEC",
    surface: "#FFFFFF",
    surfaceMuted: "#F1F2F0",
    segment: "#DFE2DD",
    sheetBack: "#F7F8F6",
    sheetMid: "#FBFBFA",
    ring: "#7C827E",
    border: "#D3D7D1",
    divider: "#E6E8E4",
    text: "#17191C",
    textMuted: "#5E6369",
    textFaint: "#8A908B",
    textInverted: "#FFFFFF",
    onTile: "#FFFFFF",
    accent: "#17191C",
    due: "#C8402A",
    paid: "#1D6B45",
    paidSoft: "#E3EFE7",
    danger: "#B3261E",
    dangerSoft: "#FBEAE8",
  },
} as const;

const dark = {
  ...shared,
  colors: {
    background: "#121413",
    surface: "#1C1F1E",
    surfaceMuted: "#262A28",
    segment: "#2C302E",
    sheetBack: "#161918",
    sheetMid: "#191C1B",
    ring: "#8A908B",
    border: "#333836",
    divider: "#2A2E2C",
    text: "#EEF0EE",
    textMuted: "#A3A9A5",
    textFaint: "#6E746F",
    textInverted: "#121413",
    onTile: "#FFFFFF",
    accent: "#EEF0EE",
    due: "#F0715A",
    paid: "#5BC08A",
    paidSoft: "#1F3328",
    danger: "#F2675C",
    dangerSoft: "#3A2220",
  },
} as const;

const themes = { light, dark } as const;

const breakpoints = { xs: 0, sm: 360, md: 480, lg: 768, xl: 1024 } as const;

type AppThemes = typeof themes;
type AppBreakpoints = typeof breakpoints;

declare module "react-native-unistyles" {
  export interface UnistylesThemes extends AppThemes {}
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  themes,
  breakpoints,
  settings: { adaptiveThemes: true },
});
