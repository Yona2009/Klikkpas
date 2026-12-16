
import { useState, type ComponentType, type ReactNode } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  Pencil,
  Settings,
  Sparkles,
} from "lucide-react-native";

const T = {
  background: "#050507",
  surface: "#101013",
  raised: "#18181E",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  goldDark: "#B89143",
  text: "#F5F1E8",
  textSecondary: "#96939A",
  textMuted: "#66636B",
  border: "rgba(255,255,255,0.075)",
  borderGold: "rgba(214,180,106,0.2)",
  success: "#55C995",
  danger: "#EF6464",
};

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

function GlassCard({
  children,
  style,
  contentStyle,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.glassCard, style]}>
      <BlurView
        intensity={18}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />

      <LinearGradient
        colors={[
          "rgba(255,255,255,0.045)",
          "rgba(255,255,255,0.012)",
        ]}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.glassContent, contentStyle]}>
        {children}
      </View>
    </View>
  );
}

function MenuItem({
  icon: Icon,
  title,
  subtitle,
  onPress,
}: MenuItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.menuItem,
        pressed && styles.menuItemPressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.menuIcon}>
        <Icon size={19} color={T.gold} strokeWidth={1.8} />
      </View>

      <View style={styles.menuText}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <ChevronRight
        size={18}
        color={T.textMuted}
        strokeWidth={1.8}
      />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState(true);

  const showComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      "Fitur ini akan tersedia setelah integrasi backend KlikkPas selesai."
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content"/>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 18) + 90,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
            <Text style={styles.title}>My Profile</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.settingsButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => showComingSoon("Settings")}
          >
            <Settings size={20} color={T.gold} strokeWidth={1.8} />
          </Pressable>
        </View>

        {/* Profile Card */}
        <GlassCard style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatar}>
                <UserRound size={34} color={T.gold} strokeWidth={1.6} />
              </View>
              <View style={styles.onlineIndicator} />
            </View>

            <View style={styles.profileInfo}>
              <View style={styles.guestBadge}>
                <Sparkles size={11} color={T.gold} />
                <Text style={styles.guestBadgeText}>GUEST ACCOUNT</Text>
              </View>

              <Text style={styles.name}>Guest User</Text>
              <Text style={styles.email}>Welcome to KlikkPas</Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.editButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => showComingSoon("Edit Profile")}
            >
              <Pencil size={16} color={T.gold} strokeWidth={1.8} />
            </Pressable>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.profileFooter}>
            <View style={styles.accountStatus}>
              <ShieldCheck size={15} color={T.success} />
              <Text style={styles.statusText}>Guest Mode</Text>
            </View>

            <Text style={styles.memberText}>KLIKKPAS MEMBER</Text>
          </View>
        </GlassCard>

        {/* Quick Access */}
        <Text style={styles.sectionTitle}>QUICK ACCESS</Text>

        <Pressable
          style={({ pressed }) => [
            styles.ticketBanner,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push("/(tabs)/tickets")}
        >
          <LinearGradient
            colors={[
              "rgba(214,180,106,0.13)",
              "rgba(214,180,106,0.035)",
            ]}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.ticketBannerIcon}>
            <Ticket size={23} color={T.gold} strokeWidth={1.8} />
          </View>

          <View style={styles.ticketBannerText}>
            <Text style={styles.ticketBannerTitle}>My Tickets</Text>
            <Text style={styles.ticketBannerSubtitle}>
              View your purchased concert tickets
            </Text>
          </View>

          <ChevronRight size={20} color={T.gold} />
        </Pressable>

        {/* Account */}
        <Text style={styles.sectionTitle}>ACCOUNT</Text>

        <GlassCard
          style={styles.menuCard}
          contentStyle={styles.menuContent}
        >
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
              <Bell size={19} color={T.gold} strokeWidth={1.8} />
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
                false: T.raised,
                true: T.goldDark,
              }}
              thumbColor={notifications ? T.goldLight : "#A1A1AA"}
            />
          </View>
        </GlassCard>

        {/* Support */}
        <Text style={styles.sectionTitle}>SUPPORT & INFORMATION</Text>

        <GlassCard
          style={styles.menuCard}
          contentStyle={styles.menuContent}
        >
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
        </GlassCard>

        {/* Sign Out */}
        <Pressable
          style={({ pressed }) => [
            styles.signOutButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() =>
            Alert.alert(
              "Guest Account",
              "Kamu sedang menggunakan KlikkPas dalam Guest Mode. Fitur sign out akan tersedia setelah sistem autentikasi terhubung."
            )
          }
        >
          <LogOut size={18} color={T.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>KLIKKPAS</Text>
          <Text style={styles.footerVersion}>
            Concert Experience Platform
          </Text>
          <Text style={styles.footerCopyright}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: T.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  eyebrow: {
    color: T.gold,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  title: {
    color: T.text,
    fontSize: 27,
    fontWeight: "800",
  },
  settingsButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.border,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPressed: {
    opacity: 0.65,
  },

  // Glass Card
  glassCard: {
    position: "relative",
    width: "100%",
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: 21,
    overflow: "hidden",
  },
  glassContent: {
    width: "100%",
  },

  // Profile
  profileCard: {
    borderColor: T.borderGold,
    marginBottom: 27,
  },
  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatar: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: "rgba(214,180,106,0.1)",
    borderWidth: 1,
    borderColor: T.borderGold,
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
    backgroundColor: T.success,
    borderWidth: 3,
    borderColor: T.surface,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 14,
  },
  guestBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    marginBottom: 6,
  },
  guestBadgeText: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  name: {
    color: T.text,
    fontSize: 18,
    fontWeight: "800",
  },
  email: {
    color: T.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },
  editButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: T.raised,
    borderWidth: 1,
    borderColor: T.border,
    alignItems: "center",
    justifyContent: "center",
  },
  profileDivider: {
    height: 1,
    backgroundColor: T.border,
    marginHorizontal: 18,
  },
  profileFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  accountStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  statusText: {
    color: T.success,
    fontSize: 11,
    fontWeight: "700",
  },
  memberText: {
    color: T.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  // Section
  sectionTitle: {
    color: T.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 11,
    marginTop: 2,
  },

  // Ticket Banner
  ticketBanner: {
    position: "relative",
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.borderGold,
    borderRadius: 18,
    padding: 15,
    marginBottom: 25,
  },
  ticketBannerIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "rgba(214,180,106,0.1)",
    borderWidth: 1,
    borderColor: T.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  ticketBannerText: {
    flex: 1,
    marginLeft: 13,
  },
  ticketBannerTitle: {
    color: T.text,
    fontSize: 14,
    fontWeight: "800",
  },
  ticketBannerSubtitle: {
    color: T.textSecondary,
    fontSize: 10,
    marginTop: 5,
  },

  // Menu
  menuCard: {
    marginBottom: 25,
  },
  menuContent: {
    paddingHorizontal: 14,
  },
  menuItem: {
    width: "100%",
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
  },
  menuItemPressed: {
    opacity: 0.65,
  },
  menuIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "rgba(214,180,106,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  menuText: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
  },
  menuTitle: {
    color: T.text,
    fontSize: 12,
    fontWeight: "700",
  },
  menuSubtitle: {
    color: T.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  menuDivider: {
    height: 1,
    backgroundColor: T.border,
    marginLeft: 51,
  },
  notificationRow: {
    width: "100%",
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
  },

  // Sign Out
  signOutButton: {
    minHeight: 51,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "rgba(239,100,100,0.055)",
    borderWidth: 1,
    borderColor: "rgba(239,100,100,0.2)",
    borderRadius: 16,
  },
  signOutText: {
    color: T.danger,
    fontSize: 12,
    fontWeight: "800",
  },

  // Footer
  footer: {
    alignItems: "center",
    marginTop: 27,
    marginBottom: 8,
  },
  footerBrand: {
    color: T.gold,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 3,
  },
  footerVersion: {
    color: T.textMuted,
    fontSize: 10,
    marginTop: 6,
  },
  footerCopyright: {
    color: T.textMuted,
    fontSize: 9,
    marginTop: 5,
  },
});