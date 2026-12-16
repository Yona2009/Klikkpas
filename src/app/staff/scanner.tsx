
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Activity,
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  Flashlight,
  Keyboard,
  ScanLine,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";

const { bg, gold, goldLight, secondary, tertiary } = {
  bg: "#050507",
  gold: "#D4AF37",
  goldLight: "#F5D77A",
  secondary: "rgba(235,235,245,0.62)",
  tertiary: "rgba(235,235,245,0.36)",
};

const T = {
  bg,
  surface: "#0B0B12",
  gold,
  goldLight,
  goldDeep: "#B8912A",
  text: "#FFFFFF",
  secondary,
  tertiary,
  separator: "rgba(255,255,255,0.1)",
  glassBorder: "rgba(255,255,255,0.14)",
  glassTop: "rgba(255,255,255,0.28)",
  borderGold: "rgba(212,175,55,0.4)",
  danger: "#FF7566",
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function Glass({
  children,
  style,
  radius = 22,
  intensity = 45,
}: {
  children: React.ReactNode;
  style?: object;
  radius?: number;
  intensity?: number;
}) {
  return (
    <View style={[styles.glass, { borderRadius: radius }, style]}>
      <BlurView
        pointerEvents="none"
        intensity={intensity}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />

      <LinearGradient
        pointerEvents="none"
        colors={[
          "rgba(255,255,255,0.12)",
          "rgba(255,255,255,0.02)",
          "rgba(255,255,255,0)",
        ]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      {children}
    </View>
  );
}

function PressScale({
  children,
  onPress,
  style,
  label,
  disabled,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: object;
  label?: string;
  disabled?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      friction: 7,
      tension: 300,
      useNativeDriver: true,
    }).start();
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => animate(0.96)}
      onPressOut={() => animate(1)}
      style={[
        style,
        {
          transform: [{ scale }],
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}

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
      duration: 620,
      delay,
      easing: Easing.out(Easing.cubic),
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
                outputRange: [22, 0],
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

function PingDot({
  size = 8,
  color = T.gold,
}: {
  size?: number;
  color?: string;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );

    loop.start();

    return () => loop.stop();
  }, [progress]);

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Animated.View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size,
          backgroundColor: color,
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.7, 0],
          }),
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 2.6],
              }),
            },
          ],
        }}
      />

      <View
        style={{
          width: size * 0.7,
          height: size * 0.7,
          borderRadius: size,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function NavBar({ scrollY }: { scrollY: Animated.Value }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const barOpacity = scrollY.interpolate({
    inputRange: [20, 90],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const titleOpacity = scrollY.interpolate({
    inputRange: [70, 120],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  return (
    <View
      pointerEvents="box-none"
      style={[styles.navWrap, { height: insets.top + 56 }]}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { opacity: barOpacity }]}
      >
        <BlurView
          intensity={80}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.navTint} />
        <View style={styles.navHairline} />
      </Animated.View>

      <View
        pointerEvents="box-none"
        style={[
          styles.navRow,
          {
            height: insets.top + 56,
            paddingTop: insets.top,
          },
        ]}
      >
        <PressScale
          label="Back"
          onPress={() => router.back()}
        >
          <Glass radius={20} intensity={50} style={styles.navBtn}>
            <ArrowLeft size={18} color={T.goldLight} />
          </Glass>
        </PressScale>

        <Animated.Text
          style={[styles.navTitle, { opacity: titleOpacity }]}
        >
          QR Scanner
        </Animated.Text>

        <Glass radius={20} intensity={50} style={styles.navBtn}>
          <ShieldCheck size={18} color={T.goldLight} />
        </Glass>
      </View>
    </View>
  );
}

function LargeTitle() {
  return (
    <View style={styles.largeWrap}>
      <View style={styles.eyebrowRow}>
        <PingDot size={7} />
        <Text style={styles.eyebrow}>STAFF PORTAL · TICKET VALIDATION</Text>
      </View>

      <Text style={styles.largeTitle}>QR Scanner</Text>

      <Text style={styles.subtitle}>
        Verify attendee tickets at the event entrance.
      </Text>
    </View>
  );
}

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? (
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

function EventCard() {
  return (
    <LinearGradient
      colors={["#3A2D14", "#17140D", "#0A0A0C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.eventCard}
    >
      <View style={styles.eventTop}>
        <View style={styles.eventIcon}>
          <Ticket size={20} color={T.goldLight} />
        </View>

        <Glass radius={14} intensity={40} style={styles.eventBadge}>
          <PingDot size={6} />
          <Text style={styles.eventBadgeText}>DEMO EVENT</Text>
        </Glass>
      </View>

      <Text style={styles.eventLabel}>CURRENT EVENT</Text>
      <Text style={styles.eventName}>Concert Experience</Text>

      <View style={styles.eventDivider} />

      <View style={styles.eventFooter}>
        <View style={styles.eventMeta}>
          <Activity size={14} color={T.goldLight} />
          <Text style={styles.eventMetaText}>Gate not assigned</Text>
        </View>

        <Text style={styles.eventStatus}>LOCAL MODE</Text>
      </View>
    </LinearGradient>
  );
}

function ScanCorner({
  position,
}: {
  position: "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
}) {
  return <View style={[styles.corner, styles[position]]} />;
}

function ScannerPreview() {
  return (
    <View style={styles.cameraArea}>
      <LinearGradient
        colors={[
          "rgba(212,175,55,0.09)",
          "rgba(10,10,14,0.05)",
          "rgba(0,0,0,0.4)",
        ]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.cameraPlaceholder}>
        <View style={styles.cameraIcon}>
          <CameraOff size={30} color={T.goldLight} />
        </View>

        <Text style={styles.cameraTitle}>Camera Preview</Text>

        <Text style={styles.cameraDescription}>
          Camera integration will be added in the next stage.
        </Text>
      </View>

      <View style={styles.scanFrame}>
        <ScanCorner position="topLeft" />
        <ScanCorner position="topRight" />
        <ScanCorner position="bottomLeft" />
        <ScanCorner position="bottomRight" />
      </View>

      <View style={styles.scanLabel}>
        <ScanLine size={14} color={T.goldLight} />
        <Text style={styles.scanLabelText}>QR SCANNING AREA</Text>
      </View>

      <View style={styles.previewIndicator}>
        <PingDot size={6} color={T.goldLight} />
        <Text style={styles.previewIndicatorText}>SCANNER READY</Text>
      </View>
    </View>
  );
}

function InstructionCard() {
  return (
    <Glass radius={18} intensity={40} style={styles.instructionCard}>
      <View style={styles.instructionIcon}>
        <Camera size={18} color={T.goldLight} />
      </View>

      <View style={styles.instructionContent}>
        <Text style={styles.instructionTitle}>Scanning Guidelines</Text>
        <Text style={styles.instructionText}>
          Make sure the ticket QR code is clear, properly lit, and fully
          visible within the scanning frame.
        </Text>
      </View>
    </Glass>
  );
}

function ControlButton({
  icon: Icon,
  label,
  active,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <PressScale
      label={label}
      onPress={onPress}
      style={[
        styles.controlButton,
        active && styles.controlButtonActive,
      ]}
    >
      <Icon
        size={19}
        color={active ? T.goldLight : T.secondary}
      />

      <Text
        style={[
          styles.controlText,
          active && { color: T.goldLight },
        ]}
      >
        {label}
      </Text>
    </PressScale>
  );
}

export default function StaffScannerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const scrollY = useRef(new Animated.Value(0)).current;

  const [manualCode, setManualCode] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  const handleManualValidation = useCallback(() => {
    const code = manualCode.trim();

    if (!code) {
      Alert.alert(
        "Missing Code",
        "Please enter a ticket code first.",
      );
      return;
    }

    if (isValidating) return;

    setIsValidating(true);

    router.push({
      pathname: "/staff/scan-result",
      params: {
        code,
      },
    } as never);

    setIsValidating(false);
  }, [manualCode, isValidating, router]);

  const ambientShift = scrollY.interpolate({
    inputRange: [0, 500],
    outputRange: [0, -160],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Ambient gold background */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ambient,
          {
            transform: [{ translateY: ambientShift }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            "rgba(212,175,55,0.2)",
            "rgba(212,175,55,0.05)",
            "rgba(5,5,7,0)",
          ]}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        contentContainerStyle={{
          paddingTop: insets.top + 60,
          paddingBottom: insets.bottom + 150,
        }}
      >
        <Reveal style={styles.pad}>
          <LargeTitle />
        </Reveal>

        <Reveal delay={100} style={[styles.pad, styles.block]}>
          <EventCard />
        </Reveal>

        <Reveal style={[styles.pad, styles.block]}>
          <SectionHeader
            title="Ticket Scanner"
            subtitle="Position the attendee QR code inside the frame."
          />

          <ScannerPreview />

          <InstructionCard />
        </Reveal>

        <Reveal style={[styles.pad, styles.block]}>
          <SectionHeader
            title="Scanner Controls"
            subtitle="Additional validation options"
          />

          <View style={styles.controls}>
            <ControlButton
              icon={Flashlight}
              label={`Flash ${flashEnabled ? "On" : "Off"}`}
              active={flashEnabled}
              onPress={() => setFlashEnabled((value) => !value)}
            />

            <ControlButton
              icon={showManualInput ? X : Keyboard}
              label={showManualInput ? "Close" : "Enter Code"}
              onPress={() => setShowManualInput((value) => !value)}
            />
          </View>
        </Reveal>

        {showManualInput && (
          <Reveal style={[styles.pad, styles.block]}>
            <Glass radius={24} intensity={45} style={styles.manualCard}>
              <View style={styles.manualHeader}>
                <View style={styles.manualIcon}>
                  <Keyboard size={19} color={T.goldLight} />
                </View>

                <View style={styles.manualHeading}>
                  <Text style={styles.manualTitle}>Manual Validation</Text>
                  <Text style={styles.manualSubtitle}>
                    Enter the booking or ticket code.
                  </Text>
                </View>
              </View>

              <Text style={styles.inputLabel}>TICKET CODE</Text>

              <TextInput
                value={manualCode}
                onChangeText={setManualCode}
                placeholder="e.g. KLP-2026-0001"
                placeholderTextColor={T.tertiary}
                autoCapitalize="characters"
                autoCorrect={false}
                style={styles.manualInput}
                editable={!isValidating}
                returnKeyType="done"
                onSubmitEditing={handleManualValidation}
              />

              <PressScale
                style={[
                  styles.validateButton,
                  isValidating && styles.validateButtonDisabled,
                ]}
                onPress={handleManualValidation}
                disabled={isValidating}
                label="Validate Ticket"
              >
                <LinearGradient
                  colors={[T.goldLight, T.gold]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />

                {isValidating ? (
                  <ActivityIndicator
                    size="small"
                    color="#15110A"
                  />
                ) : (
                  <>
                    <CheckCircle2 size={17} color="#15110A" />
                    <Text style={styles.validateButtonText}>
                      Validate Ticket
                    </Text>
                  </>
                )}
              </PressScale>
            </Glass>
          </Reveal>
        )}

        <Reveal style={styles.pad}>
          <Glass radius={16} intensity={35} style={styles.bottomNotice}>
            <ShieldCheck size={17} color={T.goldLight} />

            <Text style={styles.bottomNoticeText}>
              Manual validation uses locally stored ticket data.
            </Text>

            <PingDot size={6} />
          </Glass>
        </Reveal>

        <Text style={styles.footer}>
          KLIKKPAS STAFF PORTAL · SECURE VALIDATION
        </Text>
      </Animated.ScrollView>

      <NavBar scrollY={scrollY} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: T.bg,
  },

  ambient: {
    position: "absolute",
    top: -140,
    left: 0,
    right: 0,
    height: 520,
  },

  pad: {
    paddingHorizontal: 20,
  },

  block: {
    marginBottom: 28,
  },

  glass: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.glassBorder,
    borderTopColor: T.glassTop,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  navWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },

  navTint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(5,5,7,0.4)",
  },

  navHairline: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: T.separator,
  },

  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },

  navBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  navTitle: {
    flex: 1,
    textAlign: "center",
    color: T.text,
    fontSize: 17,
    fontWeight: "700",
  },

  largeWrap: {
    marginBottom: 22,
  },

  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 10,
  },

  eyebrow: {
    color: T.gold,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  largeTitle: {
    color: T.text,
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1,
  },

  subtitle: {
    color: T.secondary,
    fontSize: 14,
    marginTop: 6,
    lineHeight: 21,
  },

  eventCard: {
    padding: 18,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.25)",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },

  eventTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  eventIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(212,175,55,0.15)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },

  eventBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  eventBadgeText: {
    color: T.goldLight,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  eventLabel: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.6,
    marginTop: 23,
  },

  eventName: {
    color: T.text,
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 7,
  },

  eventDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.13)",
    marginVertical: 17,
  },

  eventFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  eventMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },

  eventMetaText: {
    color: T.secondary,
    fontSize: 11,
  },

  eventStatus: {
    color: T.goldLight,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  sectionHeader: {
    marginBottom: 16,
  },

  sectionTitle: {
    color: T.text,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.4,
  },

  sectionSubtitle: {
    color: T.secondary,
    fontSize: 11,
    marginTop: 6,
    lineHeight: 17,
  },

  cameraArea: {
    width: "100%",
    aspectRatio: 1,
    maxHeight: 340,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: "#0B0B12",
    borderWidth: 1,
    borderColor: T.glassBorder,
    alignItems: "center",
    justifyContent: "center",
  },

  cameraPlaceholder: {
    alignItems: "center",
    paddingHorizontal: 30,
  },

  cameraIcon: {
    width: 62,
    height: 62,
    borderRadius: 21,
    backgroundColor: "rgba(212,175,55,0.1)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.24)",
    alignItems: "center",
    justifyContent: "center",
  },

  cameraTitle: {
    color: T.text,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 15,
  },

  cameraDescription: {
    color: T.secondary,
    fontSize: 10,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 7,
  },

  scanFrame: {
    position: "absolute",
    width: "67%",
    aspectRatio: 1,
  },

  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: T.goldLight,
  },

  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 10,
  },

  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 10,
  },

  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 10,
  },

  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 10,
  },

  scanLabel: {
    position: "absolute",
    bottom: 19,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  scanLabelText: {
    color: T.goldLight,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
  },

  previewIndicator: {
    position: "absolute",
    top: 15,
    left: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.2)",
  },

  previewIndicatorText: {
    color: T.goldLight,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  instructionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    marginTop: 16,
  },

  instructionIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "rgba(212,175,55,0.12)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },

  instructionContent: {
    flex: 1,
  },

  instructionTitle: {
    color: T.text,
    fontSize: 12,
    fontWeight: "800",
  },

  instructionText: {
    color: T.secondary,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },

  controls: {
    flexDirection: "row",
    gap: 12,
  },

  controlButton: {
    flex: 1,
    height: 54,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: T.glassBorder,
    borderTopColor: T.glassTop,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  controlButtonActive: {
    backgroundColor: "rgba(212,175,55,0.1)",
    borderColor: T.borderGold,
  },

  controlText: {
    color: T.secondary,
    fontSize: 11,
    fontWeight: "700",
  },

  manualCard: {
    padding: 18,
  },

  manualHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 21,
  },

  manualIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(212,175,55,0.12)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.24)",
    alignItems: "center",
    justifyContent: "center",
  },

  manualHeading: {
    flex: 1,
  },

  manualTitle: {
    color: T.text,
    fontSize: 15,
    fontWeight: "800",
  },

  manualSubtitle: {
    color: T.secondary,
    fontSize: 10,
    marginTop: 5,
  },

  inputLabel: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 9,
  },

  manualInput: {
    height: 51,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: T.glassBorder,
    backgroundColor: "rgba(0,0,0,0.35)",
    color: T.text,
    paddingHorizontal: 14,
    fontSize: 12,
    fontWeight: "600",
  },

  validateButton: {
    height: 49,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    marginTop: 13,
  },

  validateButtonDisabled: {
    opacity: 0.65,
  },

  validateButtonText: {
    color: "#15110A",
    fontSize: 12,
    fontWeight: "900",
  },

  bottomNotice: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },

  bottomNoticeText: {
    flex: 1,
    color: T.secondary,
    fontSize: 9,
    lineHeight: 14,
  },

  footer: {
    color: T.tertiary,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.4,
    textAlign: "center",
    marginTop: 24,
    marginBottom: 10,
  },
});