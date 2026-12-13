import {
  StyleSheet,
  Text,
  TextProps,
} from "react-native";

import { COLORS, TYPOGRAPHY } from "../../constants";

type AppTextProps = TextProps & {
  children: React.ReactNode;
  variant?: "display" | "heading" | "title" | "subtitle" | "body" | "caption";
  color?: string;
  weight?: "400" | "500" | "600" | "700" | "800";
  align?: "left" | "center" | "right";
};

export default function AppText({
  children,
  variant = "body",
  color = COLORS.text,
  weight = "400",
  align = "left",
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      style={[
        styles.base,
        styles[variant],
        {
          color,
          fontWeight: weight,
          textAlign: align,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },

  display: {
    fontSize: TYPOGRAPHY.display,
    lineHeight: 44,
    fontWeight: "800",
  },

  heading: {
    fontSize: TYPOGRAPHY.heading,
    lineHeight: 36,
    fontWeight: "700",
  },

  title: {
    fontSize: TYPOGRAPHY.title,
    lineHeight: 32,
    fontWeight: "700",
  },

  subtitle: {
    fontSize: TYPOGRAPHY.subtitle,
    lineHeight: 26,
    fontWeight: "600",
  },

  body: {
    fontSize: TYPOGRAPHY.body,
    lineHeight: 22,
  },

  caption: {
    fontSize: TYPOGRAPHY.caption,
    lineHeight: 18,
  },
});