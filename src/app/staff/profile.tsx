
import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
} from "lucide-react-native";
import { COLORS } from "../../constants";

export default function StaffProfileScreen() {
  const router = useRouter();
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

      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={21} color={COLORS.text} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Staff Profile</Text>
          <Text style={styles.headerSubtitle}>
            Manage your staff account
          </Text>
        </View>

        <Pressable
          style={styles.settingsButton}
          onPress={() => showUnavailable("Account Settings")}
        >
          <Settings size={20} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <UserRound size={37} color={COLORS.primary} />
            </View>
            <View style={styles.onlineIndicator} />
          </View>

          <Text style={styles.profileName}>Staff Member</Text>
          <Text style={styles.profileEmail}>
            staff@klikkpas.com
          </Text>

          <View style={styles.roleBadge}>
            <ShieldCheck size={13} color={COLORS.primary} />
            <Text style={styles.roleBadgeText}>EVENT STAFF</Text>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.accountMeta}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>ACCOUNT STATUS</Text>
              <View style={styles.approvedStatus}>
                <BadgeCheck size={13} color={COLORS.success} />
                <Text style={styles.approvedText}>Approved</Text>
              </View>
            </View>

            <View style={styles.metaSeparator} />

            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>MEMBER SINCE</Text>
              <Text style={styles.metaValue}>December 2026</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.infoCard}>
            <InfoRow
              icon={<UserRound size={17} color={COLORS.primary} />}
              label="Full Name"
              value="Staff Member"
            />

            <View style={styles.rowDivider} />

            <InfoRow
              icon={<Mail size={17} color={COLORS.primary} />}
              label="Email Address"
              value="staff@klikkpas.com"
            />

            <View style={styles.rowDivider} />

            <InfoRow
              icon={<Phone size={17} color={COLORS.primary} />}
              label="Phone Number"
              value="+62 812-0000-0000"
            />

            <Pressable
              style={styles.editButton}
              onPress={() => showUnavailable("Edit Profile")}
            >
              <Pencil size={14} color={COLORS.primary} />
              <Text style={styles.editButtonText}>
                Edit Profile
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Staff Assignment</Text>

          <View style={styles.assignmentCard}>
            <View style={styles.assignmentHeader}>
              <View style={styles.assignmentIcon}>
                <CalendarDays
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={{ flex: 1 }}>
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
              <MapPin size={15} color={COLORS.textMuted} />
              <Text style={styles.assignmentDetailText}>
                Main Concert Venue
              </Text>
            </View>

            <View style={styles.assignmentDetail}>
              <ShieldCheck size={15} color={COLORS.textMuted} />
              <Text style={styles.assignmentDetailText}>
                Assigned Gate A
              </Text>
            </View>

            <View style={styles.assignmentDetail}>
              <Clock3 size={15} color={COLORS.textMuted} />
              <Text style={styles.assignmentDetailText}>
                Assignment pending backend synchronization
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <View style={styles.menuCard}>
            <Pressable
              style={styles.menuItem}
              onPress={() =>
                setNotificationsEnabled(!notificationsEnabled)
              }
            >
              <View style={styles.menuIcon}>
                <Bell size={17} color={COLORS.primary} />
              </View>

              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Notifications</Text>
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
                <LockKeyhole size={17} color={COLORS.primary} />
              }
              title="Privacy & Security"
              subtitle="Password and account security"
              onPress={() => showUnavailable("Privacy & Security")}
            />

            <View style={styles.rowDivider} />

            <MenuRow
              icon={
                <CircleHelp size={17} color={COLORS.primary} />
              }
              title="Help & Support"
              subtitle="Get assistance with your account"
              onPress={() => showUnavailable("Help & Support")}
            />
          </View>
        </View>

        <Pressable
          style={styles.signOutButton}
          onPress={handleSignOut}
        >
          <LogOut size={17} color={COLORS.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        <Text style={styles.footerText}>
          KLIKKPAS STAFF PORTAL
        </Text>
        <Text style={styles.versionText}>Version 1.0.0 · Preview</Text>
      </ScrollView>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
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
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuIcon}>{icon}</View>

      <View style={styles.menuTextContainer}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <ChevronRight size={18} color={COLORS.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 58,
    paddingBottom: 20,
    gap: 13,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 35,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 26,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 13,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 27,
    backgroundColor: "rgba(214,180,106,0.12)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  onlineIndicator: {
    position: "absolute",
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: COLORS.success,
    borderWidth: 3,
    borderColor: COLORS.surface,
    right: -2,
    bottom: 3,
  },
  profileName: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
  },
  profileEmail: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 5,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(214,180,106,0.10)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginTop: 13,
  },
  roleBadgeText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  profileDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    width: "100%",
    marginVertical: 19,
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
    backgroundColor: COLORS.border,
  },
  metaLabel: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  approvedStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  approvedText: {
    color: COLORS.success,
    fontSize: 11,
    fontWeight: "700",
  },
  metaValue: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "600",
  },
  section: {
    marginBottom: 23,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
  },
  infoIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginBottom: 5,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "600",
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "rgba(214,180,106,0.09)",
    borderRadius: 10,
    paddingVertical: 11,
    marginTop: 10,
  },
  editButtonText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  assignmentCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 15,
  },
  assignmentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  assignmentIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.11)",
    alignItems: "center",
    justifyContent: "center",
  },
  assignmentLabel: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 5,
  },
  assignmentEvent: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  assignmentBadge: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  assignmentBadgeText: {
    color: COLORS.primary,
    fontSize: 8,
    fontWeight: "800",
  },
  assignmentDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  assignmentDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 11,
  },
  assignmentDetailText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    flex: 1,
  },
  menuCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 13,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 11,
  },
  menuIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
  },
  menuSubtitle: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 4,
  },
  toggle: {
    width: 39,
    height: 22,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceElevated,
    padding: 3,
    justifyContent: "center",
  },
  toggleActive: {
    backgroundColor: COLORS.primaryDark,
  },
  toggleCircle: {
    width: 16,
    height: 16,
    borderRadius: 9,
    backgroundColor: COLORS.textMuted,
  },
  toggleCircleActive: {
    backgroundColor: COLORS.white,
    alignSelf: "flex-end",
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "rgba(239,68,68,0.08)",
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.2)",
    borderRadius: 13,
    paddingVertical: 14,
    marginTop: 4,
  },
  signOutText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: "700",
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 25,
  },
  versionText: {
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: "center",
    marginTop: 5,
  },
});
