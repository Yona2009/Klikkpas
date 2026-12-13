import {
  StyleSheet,
  View,
  ViewProps,
} from "react-native";

import { COLORS, RADIUS, SPACING } from "../../constants";

type AppCardProps = ViewProps & {
  children: React.ReactNode;
  variant?: "default" | "glass" | "gold";
  padding?: number;
};

export default function AppCard({
  children,
  variant = "default",
  padding = SPACING.lg,
  style,
  ...props
}: AppCardProps) {
  return (
    <View
      {...props}
      style={[
        styles.card,
        styles[variant],
        { padding },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    overflow: "hidden",
  },

  default: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },

  glass: {
    backgroundColor: "rgba(255, 255, 255, 0.045)",
    borderColor: "rgba(255, 255, 255, 0.10)",
  },

  gold: {
    backgroundColor: "rgba(214, 180, 106, 0.08)",
    borderColor: COLORS.borderGold,
  },
});