
import { Platform } from "react-native";

export const COLORS = {
  background: "#080808",
  backgroundSecondary: "#111111",
  surface: "#171717",
  surfaceSecondary: "#202020",
  surfaceElevated: "#292929",

  primary: "#D6B46A",
  primaryLight: "#F2D99A",
  primaryDark: "#B89143",

  text: "#FFFFFF",
  textSecondary: "#A1A1AA",
  textMuted: "#71717A",

  border: "#292929",
  borderGold: "rgba(214, 180, 106, 0.3)",

  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",

  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
} as const;

// Theme bawaan Expo
export const Colors = {
  light: {
    text: "#111111",
    textSecondary: "#A1A1AA",
    background: "#FFFFFF",
    backgroundElement: "#F4F4F4",
    backgroundSelected: "#EAEAEA",
    tint: COLORS.primaryDark,
    icon: "#71717A",
    tabIconDefault: "#71717A",
    tabIconSelected: COLORS.primaryDark,
  },
  dark: {
    text: COLORS.text,
    textSecondary: COLORS.textSecondary,
    background: COLORS.background,
    backgroundElement: COLORS.surface,
    backgroundSelected: COLORS.surfaceElevated,
    tint: COLORS.primary,
    icon: COLORS.textMuted,
    tabIconDefault: COLORS.textMuted,
    tabIconSelected: COLORS.primary,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

// Kompatibilitas dengan komponen bawaan Expo
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
  six: 24,
  seven: 32,
  eight: 40,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
} as const;

export const TYPOGRAPHY = {
  small: 12,
  caption: 13,
  body: 14,
  regular: 16,
  subtitle: 18,
  title: 24,
  heading: 28,
  display: 36,
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const MaxContentWidth = 600;

export const Fonts = Platform.select({
  ios: {
    sans: "System",
    serif: "Georgia",
    rounded: "System",
    mono: "Menlo",
  },
  android: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
});