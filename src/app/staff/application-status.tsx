
import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Clock3,
  ShieldCheck,
  ClipboardCheck,
  Mail,
  CheckCircle2,
  Sparkles,
  LockKeyhole,
} from "lucide-react-native";

const T = {
  background: "#050507",
  surface: "#101014",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  text: "#F5F5F5",
  muted: "#85858F",
  secondary: "#B5B5BD",
  border: "rgba(255,255,255,0.075)",
  goldBorder: "rgba(214,180,106,0.22)",
  warning: "#E8B45C",
  success: "#43C98B",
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
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 450,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 450,
        delay,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

function GlassCard({
  children,
  style,
  goldBorder = false,
}: {
  children: React.ReactNode;
  style?: object;
  goldBorder?: boolean;
}) {
  return (
    <View
      style={[
        styles.glassCard,
        goldBorder && styles.glassCardGold,
        style,
      ]}
    >
      <BlurView
        intensity={22}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[
          "rgba(255,255,255,0.055)",
          "rgba(255,255,255,0.018)",
          "rgba(255,255,255,0.008)",
        ]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glassHighlight} />
      {children}
    </View>
  );
}

function TimelineItem({
  icon,
  title,
  description,
  last = false,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  last?: boolean;
}) {
  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineVisual}>
        <View style={styles.timelineIcon}>{icon}</View>
        {!last && <View style={styles.timelineLine} />}
      </View>

      <View style={styles.timelineContent}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoDescription}>{description}</Text>
      </View>
    </View>
  );
}

export default function StaffApplicationStatusScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          "rgba(214,180,106,0.09)",
          "rgba(214,180,106,0.025)",
          "transparent",
        ]}
        locations={[0, 0.5, 1]}
        style={styles.backgroundGlow}
        pointerEvents="none"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 12,
            paddingBottom: 35 + insets.bottom,
          },
        ]}
      >
        {/* HEADER */}
        <Reveal>
          <View style={styles.header}>
            <Pressable
              style={({ pressed }) => [
                styles.headerButton,
                pressed && styles.pressed,
              ]}
              onPress={() => router.replace("/staff/login")}
            >
              <ArrowLeft size={19} color={T.text} />
            </Pressable>

            <View style={styles.headerText}>
              <Text style={styles.headerEyebrow}>
                STAFF PORTAL
              </Text>
              <Text style={styles.headerTitle}>
                Application Status
              </Text>
            </View>

            <View style={styles.headerSpacer} />
          </View>
        </Reveal>

        {/* STATUS INTRO */}
        <Reveal delay={70}>
          <View style={styles.intro}>
            <View style={styles.iconOuter}>
              <LinearGradient
                colors={[
                  "rgba(232,180,92,0.19)",
                  "rgba(214,180,106,0.045)",
                ]}
                style={styles.iconWrapper}
              >
                <Clock3
                  size={43}
                  color={T.warning}
                  strokeWidth={1.7}
                />
              </LinearGradient>

              <View style={styles.iconSparkle}>
                <Sparkles size={15} color={T.goldLight} />
              </View>
            </View>

            <View style={styles.statusEyebrow}>
              <View style={styles.statusEyebrowDot} />
              <Text style={styles.statusEyebrowText}>
                APPLICATION IN PROGRESS
              </Text>
            </View>

            <Text style={styles.title}>Under Review</Text>

            <Text style={styles.subtitle}>
              Pendaftaran Staff kamu sedang menunggu proses
              pemeriksaan dan persetujuan dari Admin KlikkPas.
            </Text>
          </View>
        </Reveal>

        {/* APPLICATION STATUS */}
        <Reveal delay={140}>
          <GlassCard style={styles.statusCard} goldBorder>
            <View style={styles.cardHeader}>
              <View style={styles.cardHeaderIcon}>
                <ClipboardCheck size={17} color={T.gold} />
              </View>

              <View style={styles.cardHeaderText}>
                <Text style={styles.cardLabel}>
                  CURRENT APPLICATION STATUS
                </Text>
                <Text style={styles.cardSubtitle}>
                  Your registration progress
                </Text>
              </View>
            </View>

            <View style={styles.statusPanel}>
              <View style={styles.statusPanelLeft}>
                <View style={styles.statusDotOuter}>
                  <View style={styles.statusDot} />
                </View>

                <View>
                  <Text style={styles.statusText}>
                    Pending Approval
                  </Text>
                  <Text style={styles.statusDescription}>
                    Waiting for admin verification
                  </Text>
                </View>
              </View>

              <View style={styles.pendingBadge}>
                <Text style={styles.pendingBadgeText}>
                  PENDING
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.timelineHeading}>
              APPLICATION TIMELINE
            </Text>

            <View style={styles.timeline}>
              <TimelineItem
                icon={
                  <CheckCircle2
                    size={17}
                    color={T.success}
                  />
                }
                title="Application Submitted"
                description="Formulir pendaftaran telah selesai diisi."
              />

              <TimelineItem
                icon={
                  <ShieldCheck
                    size={17}
                    color={T.warning}
                  />
                }
                title="Admin Verification"
                description="Admin akan memeriksa dan menentukan status pendaftaran."
              />

              <TimelineItem
                icon={
                  <Mail
                    size={17}
                    color={T.muted}
                  />
                }
                title="Access Notification"
                description="Informasi persetujuan akan tersedia setelah sistem backend terhubung."
                last
              />
            </View>
          </GlassCard>
        </Reveal>

        {/* NOTICE */}
        <Reveal delay={210}>
          <GlassCard style={styles.noticeCard}>
            <View style={styles.noticeIcon}>
              <LockKeyhole size={18} color={T.gold} />
            </View>

            <View style={styles.noticeContent}>
              <Text style={styles.noticeTitle}>
                Dashboard Access Restricted
              </Text>
              <Text style={styles.noticeText}>
                Kamu belum bisa mengakses Staff Dashboard sebelum
                mendapatkan persetujuan Admin.
              </Text>
            </View>
          </GlassCard>
        </Reveal>

        {/* BACK BUTTON */}
        <Reveal delay={270}>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.replace("/staff/login")}
          >
            <LinearGradient
              colors={[T.goldLight, T.gold, "#B9954F"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.buttonGradient}
            >
              <ArrowLeft size={17} color="#17130B" />
              <Text style={styles.buttonText}>
                Back to Staff Login
              </Text>
            </LinearGradient>
          </Pressable>
        </Reveal>

        {/* FOOTER */}
        <Reveal delay={320}>
          <View style={styles.footer}>
            <View style={styles.footerBrand}>
              <Sparkles size={12} color={T.gold} />
              <Text style={styles.footerText}>
                KLIKKPAS STAFF PORTAL
              </Text>
            </View>
            <Text style={styles.versionText}>
              Version 1.0.0 · Preview
            </Text>
          </View>
        </Reveal>
      </ScrollView>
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
    top: 0,
    left: 0,
    right: 0,
    height: 420,
  },
  scrollContent: {
    paddingHorizontal: 22,
    flexGrow: 1,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 35,
  },
  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: T.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  headerEyebrow: {
    color: T.gold,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 4,
  },
  headerTitle: {
    color: T.text,
    fontSize: 17,
    fontWeight: "700",
  },
  headerSpacer: {
    width: 43,
  },

  // GLASS
  glassCard: {
    backgroundColor: T.surface,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: T.border,
    overflow: "hidden",
  },
  glassCardGold: {
    borderColor: T.goldBorder,
  },
  glassHighlight: {
    position: "absolute",
    top: 0,
    left: 15,
    right: 15,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.11)",
  },
  pressed: {
    opacity: 0.7,
  },

  // INTRO
  intro: {
    alignItems: "center",
    marginBottom: 28,
  },
  iconOuter: {
    position: "relative",
    marginBottom: 23,
  },
  iconWrapper: {
    width: 105,
    height: 105,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(232,180,92,0.24)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconSparkle: {
    position: "absolute",
    top: -5,
    right: -7,
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: "#17150F",
    borderWidth: 1,
    borderColor: T.goldBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  statusEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 10,
  },
  statusEyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: T.warning,
  },
  statusEyebrowText: {
    color: T.warning,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    color: T.text,
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.7,
  },
  subtitle: {
    color: T.secondary,
    fontSize: 11,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 11,
    paddingHorizontal: 7,
    maxWidth: 330,
  },

  // STATUS CARD
  statusCard: {
    padding: 17,
    marginBottom: 17,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 17,
  },
  cardHeaderIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.09)",
    borderWidth: 1,
    borderColor: T.goldBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeaderText: {
    flex: 1,
  },
  cardLabel: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  cardSubtitle: {
    color: T.muted,
    fontSize: 9,
    marginTop: 4,
  },
  statusPanel: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(232,180,92,0.065)",
    borderWidth: 1,
    borderColor: "rgba(232,180,92,0.15)",
    borderRadius: 13,
    padding: 13,
  },
  statusPanelLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  statusDotOuter: {
    width: 25,
    height: 25,
    borderRadius: 9,
    backgroundColor: "rgba(232,180,92,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: T.warning,
  },
  statusText: {
    color: T.warning,
    fontSize: 12,
    fontWeight: "700",
  },
  statusDescription: {
    color: T.muted,
    fontSize: 8,
    marginTop: 4,
  },
  pendingBadge: {
    backgroundColor: "rgba(232,180,92,0.12)",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginLeft: 7,
  },
  pendingBadgeText: {
    color: T.warning,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  divider: {
    height: 1,
    backgroundColor: T.border,
    marginVertical: 19,
  },
  timelineHeading: {
    color: T.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 17,
  },

  // TIMELINE
  timeline: {
    paddingLeft: 1,
  },
  timelineItem: {
    flexDirection: "row",
    minHeight: 75,
  },
  timelineVisual: {
    width: 37,
    alignItems: "center",
  },
  timelineIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: T.border,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineLine: {
    width: 1,
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.10)",
    marginVertical: 5,
  },
  timelineContent: {
    flex: 1,
    paddingLeft: 9,
    paddingTop: 2,
    paddingBottom: 18,
  },
  infoTitle: {
    color: T.text,
    fontSize: 11,
    fontWeight: "700",
  },
  infoDescription: {
    color: T.secondary,
    fontSize: 9,
    lineHeight: 16,
    marginTop: 5,
  },

  // NOTICE
  noticeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 15,
    marginBottom: 22,
    borderColor: "rgba(214,180,106,0.16)",
  },
  noticeIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "rgba(214,180,106,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  noticeContent: {
    flex: 1,
  },
  noticeTitle: {
    color: T.goldLight,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 5,
  },
  noticeText: {
    color: T.muted,
    fontSize: 9,
    lineHeight: 16,
  },

  // BUTTON
  button: {
    width: "100%",
    height: 53,
    borderRadius: 14,
    overflow: "hidden",
  },
  buttonGradient: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  buttonText: {
    color: "#17130B",
    fontSize: 12,
    fontWeight: "800",
  },
  buttonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },

  // FOOTER
  footer: {
    alignItems: "center",
    marginTop: 27,
  },
  footerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  footerText: {
    color: T.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.7,
  },
  versionText: {
    color: "#5F5F68",
    fontSize: 9,
    marginTop: 7,
  },
});
