
import { useState, type ComponentType } from "react";
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  UserRound,
  Ticket,
  Bell,
  CreditCard,
  ShieldCheck,
  CircleHelp,
  FileText,
  Info,
  ChevronRight,
  LogOut,
  Mail,
  Pencil,
  Settings,
  Sparkles,
} from "lucide-react-native";
import { COLORS } from "../../constants";

type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

type MenuItemProps = {
  icon: ComponentType<IconProps>;
  title: string;
  subtitle: string;
  onPress: () => void;
  danger?: boolean;
};

function MenuItem({
  icon: Icon,
  title,
  subtitle,
  onPress,
  danger = false,
}: MenuItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.menuItem,
        pressed && styles.menuItemPressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.menuIcon, danger && styles.dangerIcon]}>
        <Icon
          size={19}
          color={danger ? COLORS.danger : COLORS.primary}
          strokeWidth={1.8}
        />
      </View>

      <View style={styles.menuText}>
        <Text style={[styles.menuTitle, danger && styles.dangerText]}>
          {title}
        </Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <ChevronRight
        size={18}
        color={COLORS.textMuted}
        strokeWidth={1.8}
      />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);

  const showComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      "Fitur ini akan tersedia setelah integrasi backend KlikkPas selesai."
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
            <Text style={styles.title}>My Profile</Text>
          </View>

          <Pressable
            style={styles.settingsButton}
            onPress={() => showComingSoon("Settings")}
          >
            <Settings size={20} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatar}>
                <UserRound size={34} color={COLORS.primary} />
              </View>
              <View style={styles.onlineIndicator} />
            </View>

            <View style={styles.profileInfo}>
              <View style={styles.guestBadge}>
                <Sparkles size={11} color={COLORS.primary} />
                <Text style={styles.guestBadgeText}>GUEST ACCOUNT</Text>
              </View>

              <Text style={styles.name}>Guest User</Text>
              <Text style={styles.email}>Welcome to KlikkPas</Text>
            </View>

            <Pressable
              style={styles.editButton}
              onPress={() => showComingSoon("Edit Profile")}
            >
              <Pencil size={16} color={COLORS.primary} />
            </Pressable>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.profileFooter}>
            <View style={styles.accountStatus}>
              <ShieldCheck size={15} color={COLORS.success} />
              <Text style={styles.statusText}>Guest Mode</Text>
            </View>

            <Text style={styles.memberText}>KLIKKPAS MEMBER</Text>
          </View>
        </View>

        {/* Quick Access */}
        <Text style={styles.sectionTitle}>QUICK ACCESS</Text>

        <Pressable
          style={styles.ticketBanner}
          onPress={() => router.push("/(tabs)/tickets")}
        >
          <View style={styles.ticketBannerIcon}>
            <Ticket size={24} color={COLORS.primary} />
          </View>

          <View style={styles.ticketBannerText}>
            <Text style={styles.ticketBannerTitle}>My Tickets</Text>
            <Text style={styles.ticketBannerSubtitle}>
              View your purchased concert tickets
            </Text>
          </View>

          <ChevronRight size={20} color={COLORS.primary} />
        </Pressable>

        {/* Account */}
        <Text style={styles.sectionTitle}>ACCOUNT</Text>

        <View style={styles.menuCard}>
          <MenuItem
            icon={UserRound}
            title="Personal Information"
            subtitle="Manage your account details"
            onPress={() => showComingSoon("Personal Information")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon={CreditCard}
            title="Payment Methods"
            subtitle="Manage your payment preferences"
            onPress={() => showComingSoon("Payment Methods")}
          />

          <View style={styles.menuDivider} />

          <View style={styles.notificationRow}>
            <View style={styles.menuIcon}>
              <Bell size={19} color={COLORS.primary} />
            </View>

            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>Notifications</Text>
              <Text style={styles.menuSubtitle}>
                Receive event and ticket updates
              </Text>
            </View>

            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{
                false: COLORS.surfaceElevated,
                true: COLORS.primaryDark,
              }}
              thumbColor={notifications ? COLORS.primaryLight : "#A1A1AA"}
            />
          </View>
        </View>

        {/* Support */}
        <Text style={styles.sectionTitle}>SUPPORT & INFORMATION</Text>

        <View style={styles.menuCard}>
          <MenuItem
            icon={CircleHelp}
            title="Help Center"
            subtitle="Get help with KlikkPas"
            onPress={() => showComingSoon("Help Center")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon={FileText}
            title="Terms & Privacy"
            subtitle="Read our terms and privacy policy"
            onPress={() => showComingSoon("Terms & Privacy")}
          />

          <View style={styles.menuDivider} />

          <MenuItem
            icon={Info}
            title="About KlikkPas"
            subtitle="Application information"
            onPress={() => showComingSoon("About KlikkPas")}
          />
        </View>

        {/* Sign Out */}
        <Pressable
          style={styles.signOutButton}
          onPress={() =>
            Alert.alert(
              "Guest Account",
              "Kamu sedang menggunakan KlikkPas dalam Guest Mode. Fitur sign out akan tersedia setelah sistem autentikasi terhubung."
            )
          }
        >
          <LogOut size={18} color={COLORS.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>KLIKKPAS</Text>
          <Text style={styles.footerVersion}>Concert Experience Platform</Text>
          <Text style={styles.footerCopyright}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 125,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.8,
    marginBottom: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "800",
  },
  settingsButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 23,
    padding: 20,
    marginBottom: 30,
  },
  profileTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrapper: {
    position: "relative",
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 23,
    backgroundColor: "rgba(214,180,106,0.12)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  onlineIndicator: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: COLORS.success,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },
  guestBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    marginBottom: 7,
  },
  guestBadgeText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  name: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
  },
  email: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },
  editButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  profileDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 18,
  },
  profileFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accountStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  statusText: {
    color: COLORS.success,
    fontSize: 11,
    fontWeight: "700",
  },
  memberText: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 13,
    marginTop: 3,
  },
  ticketBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(214,180,106,0.08)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 18,
    padding: 16,
    marginBottom: 29,
  },
  ticketBannerIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "rgba(214,180,106,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  ticketBannerText: {
    flex: 1,
    marginLeft: 13,
  },
  ticketBannerTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },
  ticketBannerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 5,
  },
  menuCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 19,
    paddingHorizontal: 14,
    marginBottom: 29,
  },
  menuItem: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
  },
  menuItemPressed: {
    opacity: 0.65,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "rgba(214,180,106,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  menuText: {
    flex: 1,
    marginLeft: 13,
  },
  menuTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
  menuSubtitle: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 52,
  },
  notificationRow: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
  },
  dangerIcon: {
    backgroundColor: "rgba(239,68,68,0.09)",
  },
  dangerText: {
    color: COLORS.danger,
  },
  signOutButton: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "rgba(239,68,68,0.06)",
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.2)",
    borderRadius: 16,
    marginTop: 0,
  },
  signOutText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: "800",
  },
  footer: {
    alignItems: "center",
    marginTop: 30,
  },
  footerBrand: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 3,
  },
  footerVersion: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 6,
  },
  footerCopyright: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 5,
  },
});