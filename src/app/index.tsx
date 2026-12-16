
import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight, Music2, ShieldCheck, UserRound } from "lucide-react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const T = {
  background: "#050507",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  goldDark: "#B89143",
  text: "#F5F1E8",
  secondary: "#96939A",
  border: "rgba(255,255,255,0.075)",
  borderGold: "rgba(214,180,106,0.24)",
};

function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: object;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 550,
      delay,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [delay, progress]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [14, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

function AccountOption({
  title,
  description,
  type,
  onPress,
}: {
  title: string;
  description: string;
  type: "customer" | "staff";
  onPress: () => void;
}) {
  const isCustomer = type === "customer";
  const Icon = isCustomer ? UserRound : ShieldCheck;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionPressable,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.optionWrapper,
          isCustomer && styles.customerBorder,
        ]}
      >
        <BlurView intensity={22} tint="dark" style={styles.optionCard}>
          <LinearGradient
            colors={
              isCustomer
                ? [
                    "rgba(214,180,106,0.11)",
                    "rgba(255,255,255,0.015)",
                  ]
                : [
                    "rgba(255,255,255,0.045)",
                    "rgba(255,255,255,0.008)",
                  ]
            }
            style={StyleSheet.absoluteFill}
          />

          <View
            style={[
              styles.optionIcon,
              isCustomer && styles.customerIcon,
            ]}
          >
            <Icon size={21} color={T.gold} strokeWidth={1.9} />
          </View>

          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>{title}</Text>
            <Text style={styles.optionDescription}>
              {description}
            </Text>
          </View>

          <ArrowRight size={19} color={T.gold} strokeWidth={2} />
        </BlurView>
      </View>
    </Pressable>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.backgroundGlow} />
      <View style={styles.backgroundGlowSecondary} />

      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 18),
            paddingBottom: Math.max(insets.bottom, 18),
          },
        ]}
      >
        <Reveal>
          <View style={styles.brandSection}>
            <LinearGradient
              colors={[T.goldLight, T.gold, T.goldDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logo}
            >
              <Music2
                size={25}
                color={T.background}
                strokeWidth={2.4}
              />
            </LinearGradient>

            <Text style={styles.brand}>KLIKKPAS</Text>
          </View>
        </Reveal>

        <View style={styles.middleSection}>
          <Reveal delay={100}>
            <View style={styles.headingSection}>
              <Text style={styles.heading}>
                Welcome to{"\n"}
                <Text style={styles.headingGold}>KlikkPas.</Text>
              </Text>

              <Text style={styles.subtitle}>
                Choose your account to continue.
              </Text>
            </View>
          </Reveal>

          <Reveal delay={180}>
            <View style={styles.selectionSection}>
              <AccountOption
                type="customer"
                title="Continue as Customer"
                description="Discover events and manage your tickets."
                onPress={() => router.push("/auth/customer-login")}
              />

              <AccountOption
                type="staff"
                title="Continue as Staff"
                description="Access event management and ticket scanning."
                onPress={() => router.push("/staff/login")}
              />
            </View>
          </Reveal>
        </View>

        <Reveal delay={260}>
          <Text style={styles.bottomText}>
            YOUR EVENT. YOUR EXPERIENCE.
          </Text>
        </Reveal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: T.background,
  },
  backgroundGlow: {
    position: "absolute",
    top: -100,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(214,180,106,0.055)",
  },
  backgroundGlowSecondary: {
    position: "absolute",
    bottom: -100,
    right: -120,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(184,145,67,0.035)",
  },
  content: {
    flex: 1,
    paddingHorizontal: 25,
    justifyContent: "space-between",
  },
  brandSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 12,
  },
  logo: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: T.text,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 3.5,
  },
  middleSection: {
    width: "100%",
    gap: 35,
  },
  headingSection: {
    alignItems: "center",
  },
  heading: {
    color: T.text,
    fontSize: 34,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 43,
    letterSpacing: -1,
  },
  headingGold: {
    color: T.goldLight,
  },
  subtitle: {
    color: T.secondary,
    fontSize: 12,
    marginTop: 12,
  },
  selectionSection: {
    gap: 13,
  },
  optionPressable: {
    borderRadius: 18,
  },
  optionWrapper: {
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.border,
    backgroundColor: "rgba(17,17,20,0.82)",
  },
  customerBorder: {
    borderColor: T.borderGold,
  },
  optionCard: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 13,
    overflow: "hidden",
  },
  optionIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: T.border,
    alignItems: "center",
    justifyContent: "center",
  },
  customerIcon: {
    backgroundColor: "rgba(214,180,106,0.1)",
    borderColor: T.borderGold,
  },
  optionText: {
    flex: 1,
    gap: 5,
  },
  optionTitle: {
    color: T.text,
    fontSize: 12,
    fontWeight: "800",
  },
  optionDescription: {
    color: T.secondary,
    fontSize: 10,
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  bottomText: {
    color: "rgba(150,147,154,0.55)",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.8,
    textAlign: "center",
    marginBottom: 12,
  },
});