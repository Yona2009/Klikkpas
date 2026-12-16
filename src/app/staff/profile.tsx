
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Alert,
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
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  MapPin,
  ChevronRight,
  Settings,
  Bell,
  LockKeyhole,
  CircleHelp,
  LogOut,
  BadgeCheck,
  Clock3,
  Pencil,
  Sparkles,
} from "lucide-react-native";
import { COLORS } from "../../constants";

const T = {
  background: "#050507",
  surface: "#101014",
  surfaceLight: "#17171D",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  text: "#F5F5F5",
  muted: "#85858F",
  border: "rgba(255,255,255,0.075)",
  goldBorder: "rgba(214,180,106,0.22)",
  success: "#43C98B",
  danger: "#EF6464",
};

function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: object;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(15)).current;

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
  children: ReactNode;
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

function SectionTitle({ children }: { children: string }) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionAccent} />
      <Text style={styles.sectionTitle}>{children}</Text>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>{icon}</View>

      <View style={styles.infoTextContainer}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

function MenuRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.menuItem,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.menuIcon}>{icon}</View>

      <View style={styles.menuTextContainer}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <ChevronRight size={17} color={T.muted} />
    </Pressable>
  );
}

export default function StaffProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [notificationsEnabled, setNotificationsEnabled] =
    useState(true);

  const showUnavailable = (feature: string) => {
    Alert.alert(
      feature,
      "Fitur ini akan tersedia setelah backend KlikkPas terhubung."
    );
  };

  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Apakah kamu yakin ingin keluar dari Staff Portal?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: () => router.replace("/"),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          "rgba(214,180,106,0.075)",
          "rgba(214,180,106,0.018)",
          "transparent",
        ]}
        locations={[0, 0.45, 1]}
        style={styles.backgroundGlow}
        pointerEvents="none"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 12,
            paddingBottom: 115 + insets.bottom,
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
              onPress={() => router.back()}
            >
              <ArrowLeft size={19} color={T.text} />
            </Pressable>

            <View style={styles.headerText}>
              <Text style={styles.headerEyebrow}>
                STAFF PORTAL
              </Text>
              <Text style={styles.headerTitle}>My Profile</Text>
              <Text style={styles.headerSubtitle}>
                Manage your staff account
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.headerButton,
                pressed && styles.pressed,
              ]}
              onPress={() => showUnavailable("Account Settings")}
            >
              <Settings size={19} color={T.gold} />
            </Pressable>
          </View>
        </Reveal>

        {/* PROFILE CARD */}
        <Reveal delay={70}>
          <GlassCard style={styles.profileCard} goldBorder>
            <View style={styles.profileTopGlow} />

            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={[
                  "rgba(242,217,154,0.24)",
                  "rgba(214,180,106,0.07)",
                ]}
                style={styles.avatar}
              >
                <UserRound size={39} color={T.goldLight} />
              </LinearGradient>

              <View style={styles.onlineIndicator} />
            </View>

            <Text style={styles.profileName}>Staff Member</Text>
            <Text style={styles.profileEmail}>
              staff@klikkpas.com
            </Text>

            <View style={styles.roleBadge}>
              <ShieldCheck size={13} color={T.gold} />
              <Text style={styles.roleBadgeText}>
                EVENT STAFF
              </Text>
            </View>

            <View style={styles.profileDivider} />

            <View style={styles.accountMeta}>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>
                  ACCOUNT STATUS
                </Text>
                <View style={styles.approvedStatus}>
                  <BadgeCheck size={14} color={T.success} />
                  <Text style={styles.approvedText}>
                    Approved
                  </Text>
                </View>
              </View>

              <View style={styles.metaSeparator} />

              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>
                  MEMBER SINCE
                </Text>
                <Text style={styles.metaValue}>
                  December 2026
                </Text>
              </View>
            </View>
          </GlassCard>
        </Reveal>

        {/* PERSONAL INFORMATION */}
        <Reveal delay={130}>
          <View style={styles.section}>
            <SectionTitle>Personal Information</SectionTitle>

            <GlassCard style={styles.infoCard}>
              <InfoRow
                icon={<UserRound size={17} color={T.gold} />}
                label="Full Name"
                value="Staff Member"
              />

              <View style={styles.rowDivider} />

              <InfoRow
                icon={<Mail size={17} color={T.gold} />}
                label="Email Address"
                value="staff@klikkpas.com"
              />

              <View style={styles.rowDivider} />

              <InfoRow
                icon={<Phone size={17} color={T.gold} />}
                label="Phone Number"
                value="+62 812-0000-0000"
              />

              <Pressable
                style={({ pressed }) => [
                  styles.editButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => showUnavailable("Edit Profile")}
              >
                <Pencil size={14} color={T.gold} />
                <Text style={styles.editButtonText}>
                  Edit Profile
                </Text>
                <ChevronRight size={14} color={T.gold} />
              </Pressable>
            </GlassCard>
          </View>
        </Reveal>

        {/* STAFF ASSIGNMENT */}
        <Reveal delay={190}>
          <View style={styles.section}>
            <SectionTitle>Staff Assignment</SectionTitle>

            <GlassCard style={styles.assignmentCard}>
              <View style={styles.assignmentHeader}>
                <LinearGradient
                  colors={[
                    "rgba(242,217,154,0.19)",
                    "rgba(214,180,106,0.055)",
                  ]}
                  style={styles.assignmentIcon}
                >
                  <CalendarDays size={20} color={T.gold} />
                </LinearGradient>

                <View style={styles.assignmentHeading}>
                  <Text style={styles.assignmentLabel}>
                    ASSIGNED EVENT
                  </Text>
                  <Text style={styles.assignmentEvent}>
                    Concert Experience
                  </Text>
                </View>

                <View style={styles.assignmentBadge}>
                  <Text style={styles.assignmentBadgeText}>
                    DEMO
                  </Text>
                </View>
              </View>

              <View style={styles.assignmentDivider} />

              <View style={styles.assignmentDetail}>
                <MapPin size={15} color={T.gold} />
                <Text style={styles.assignmentDetailText}>
                  Main Concert Venue
                </Text>
              </View>

              <View style={styles.assignmentDetail}>
                <ShieldCheck size={15} color={T.gold} />
                <Text style={styles.assignmentDetailText}>
                  Assigned Gate A
                </Text>
              </View>

              <View style={styles.assignmentDetail}>
                <Clock3 size={15} color={T.gold} />
                <Text style={styles.assignmentDetailText}>
                  Assignment pending backend synchronization
                </Text>
              </View>
            </GlassCard>
          </View>
        </Reveal>

        {/* PREFERENCES */}
        <Reveal delay={250}>
          <View style={styles.section}>
            <SectionTitle>Preferences</SectionTitle>

            <GlassCard style={styles.menuCard}>
              <Pressable
                style={({ pressed }) => [
                  styles.menuItem,
                  pressed && styles.pressed,
                ]}
                onPress={() =>
                  setNotificationsEnabled(!notificationsEnabled)
                }
              >
                <View style={styles.menuIcon}>
                  <Bell size={17} color={T.gold} />
                </View>

                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuTitle}>
                    Notifications
                  </Text>
                  <Text style={styles.menuSubtitle}>
                    Manage notification preferences
                  </Text>
                </View>

                <View
                  style={[
                    styles.toggle,
                    notificationsEnabled && styles.toggleActive,
                  ]}
                >
                  <View
                    style={[
                      styles.toggleCircle,
                      notificationsEnabled &&
                        styles.toggleCircleActive,
                    ]}
                  />
                </View>
              </Pressable>

              <View style={styles.rowDivider} />

              <MenuRow
                icon={
                  <LockKeyhole size={17} color={T.gold} />
                }
                title="Privacy & Security"
                subtitle="Password and account security"
                onPress={() =>
                  showUnavailable("Privacy & Security")
                }
              />

              <View style={styles.rowDivider} />

              <MenuRow
                icon={
                  <CircleHelp size={17} color={T.gold} />
                }
                title="Help & Support"
                subtitle="Get assistance with your account"
                onPress={() => showUnavailable("Help & Support")}
              />
            </GlassCard>
          </View>
        </Reveal>

        {/* SIGN OUT */}
        <Reveal delay={300}>
          <Pressable
            style={({ pressed }) => [
              styles.signOutButton,
              pressed && styles.signOutPressed,
            ]}
            onPress={handleSignOut}
          >
            <LogOut size={17} color={T.danger} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </Reveal>

        {/* FOOTER */}
        <Reveal delay={350}>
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
    height: 390,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 25,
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
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    color: T.muted,
    fontSize: 11,
    marginTop: 4,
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
    opacity: 0.72,
  },

  // PROFILE
  profileCard: {
    padding: 21,
    alignItems: "center",
    marginBottom: 29,
  },
  profileTopGlow: {
    position: "absolute",
    top: -85,
    width: 220,
    height: 150,
    borderRadius: 100,
    backgroundColor: "rgba(214,180,106,0.065)",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 14,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: T.goldBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  onlineIndicator: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 9,
    backgroundColor: T.success,
    borderWidth: 3,
    borderColor: T.surface,
    right: -2,
    bottom: 4,
  },
  profileName: {
    color: T.text,
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  profileEmail: {
    color: T.muted,
    fontSize: 11,
    marginTop: 6,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(214,180,106,0.09)",
    borderWidth: 1,
    borderColor: T.goldBorder,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 14,
  },
  roleBadgeText: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  profileDivider: {
    height: 1,
    backgroundColor: T.border,
    width: "100%",
    marginVertical: 20,
  },
  accountMeta: {
    flexDirection: "row",
    width: "100%",
  },
  metaItem: {
    flex: 1,
    alignItems: "center",
  },
  metaSeparator: {
    width: 1,
    backgroundColor: T.border,
  },
  metaLabel: {
    color: T.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginBottom: 9,
  },
  approvedStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  approvedText: {
    color: T.success,
    fontSize: 11,
    fontWeight: "700",
  },
  metaValue: {
    color: T.text,
    fontSize: 11,
    fontWeight: "600",
  },

  // SECTIONS
  section: {
    marginBottom: 25,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 13,
  },
  sectionAccent: {
    width: 3,
    height: 16,
    borderRadius: 3,
    backgroundColor: T.gold,
  },
  sectionTitle: {
    color: T.text,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.2,
  },

  // PERSONAL INFORMATION
  infoCard: {
    paddingHorizontal: 15,
    paddingTop: 5,
    paddingBottom: 13,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  infoIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.085)",
    borderWidth: 1,
    borderColor: "rgba(214,180,106,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    color: T.muted,
    fontSize: 9,
    marginBottom: 5,
  },
  infoValue: {
    color: T.text,
    fontSize: 11,
    fontWeight: "600",
  },
  rowDivider: {
    height: 1,
    backgroundColor: T.border,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(214,180,106,0.075)",
    borderWidth: 1,
    borderColor: "rgba(214,180,106,0.13)",
    borderRadius: 11,
    paddingVertical: 12,
    marginTop: 12,
  },
  editButtonText: {
    color: T.gold,
    fontSize: 11,
    fontWeight: "700",
  },

  // ASSIGNMENT
  assignmentCard: {
    padding: 16,
  },
  assignmentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  assignmentIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: T.goldBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  assignmentHeading: {
    flex: 1,
  },
  assignmentLabel: {
    color: T.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 5,
  },
  assignmentEvent: {
    color: T.text,
    fontSize: 13,
    fontWeight: "700",
  },
  assignmentBadge: {
    backgroundColor: "rgba(214,180,106,0.10)",
    borderWidth: 1,
    borderColor: T.goldBorder,
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  assignmentBadgeText: {
    color: T.gold,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  assignmentDivider: {
    height: 1,
    backgroundColor: T.border,
    marginVertical: 16,
  },
  assignmentDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 13,
  },
  assignmentDetailText: {
    color: "#B5B5BD",
    fontSize: 10,
    flex: 1,
    lineHeight: 15,
  },

  // PREFERENCES
  menuCard: {
    paddingHorizontal: 13,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 11,
  },
  menuIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.085)",
    borderWidth: 1,
    borderColor: "rgba(214,180,106,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    color: T.text,
    fontSize: 11,
    fontWeight: "700",
  },
  menuSubtitle: {
    color: T.muted,
    fontSize: 9,
    marginTop: 5,
  },
  toggle: {
    width: 41,
    height: 23,
    borderRadius: 12,
    backgroundColor: "#292930",
    padding: 3,
    justifyContent: "center",
  },
  toggleActive: {
    backgroundColor: "rgba(214,180,106,0.55)",
  },
  toggleCircle: {
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: "#92929B",
  },
  toggleCircleActive: {
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-end",
  },

  // SIGN OUT
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "rgba(239,100,100,0.065)",
    borderWidth: 1,
    borderColor: "rgba(239,100,100,0.19)",
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 2,
  },
  signOutPressed: {
    opacity: 0.65,
    backgroundColor: "rgba(239,100,100,0.12)",
  },
  signOutText: {
    color: T.danger,
    fontSize: 12,
    fontWeight: "700",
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