import { useRouter } from "expo-router";
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Clock3,
  DoorOpen,
  History,
  LogOut,
  ScanLine,
  ShieldCheck,
  Ticket,
  Users,
  WalletCards,
} from "lucide-react-native";
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../../constants";

const stats = [
  {
    label: "Tickets Sold",
    value: "12,500",
    detail: "Total tickets",
    icon: Ticket,
  },
  {
    label: "Checked In",
    value: "7,850",
    detail: "Attendees arrived",
    icon: Users,
  },
  {
    label: "Remaining",
    value: "4,650",
    detail: "Not checked in",
    icon: Clock3,
  },
];

const actions = [
  {
    title: "Scan Ticket",
    description: "Validate attendee QR",
    icon: ScanLine,
    color: COLORS.primary,
    route: "/staff/scanner" as const,
  },
  {
    title: "Scan History",
    description: "View recent scans",
    icon: History,
    color: "#60A5FA",
    route: "/staff/scan-history" as const,
  },
  {
    title: "Redeem Ticket",
    description: "Verify booking code",
    icon: WalletCards,
    color: "#4ADE80",
    route: null,
  },
  {
    title: "Gate Information",
    description: "View gate assignment",
    icon: DoorOpen,
    color: "#C084FC",
    route: "/staff/gate-management" as const,
  },
];

export default function StaffDashboard() {
  const router = useRouter();

  const handleAction = (title: string, route: string | null) => {
  if (route) {
    router.push(route as never);
    return;
  }

  if (title === "Redeem Ticket") {
    router.push("/staff/redemption");
  }
};

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => router.replace("/"),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>STAFF PORTAL</Text>
            <Text style={styles.greeting}>Dashboard</Text>
            <Text style={styles.subtitle}>
              Welcome back, Staff Member
            </Text>
          </View>

          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/staff/profile")}
          >
            <ShieldCheck size={23} color={COLORS.primary} />
          </Pressable>
        </View>

        <View style={styles.demoBanner}>
          <Activity size={16} color={COLORS.primary} />
          <Text style={styles.demoText}>
            DEMO MODE · Data is not connected to server
          </Text>
        </View>

        <LinearGradient
          colors={["#302719", "#1B1812", "#151515"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.eventCard}
        >
          <View style={styles.eventTop}>
            <View style={styles.eventIcon}>
              <Ticket size={21} color={COLORS.primary} />
            </View>
            <View style={styles.eventBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.eventBadgeText}>SAMPLE EVENT</Text>
            </View>
          </View>

          <Text style={styles.eventLabel}>CURRENT EVENT</Text>
          <Text style={styles.eventName}>Concert Experience</Text>

          <View style={styles.eventDetails}>
            <View style={styles.eventDetail}>
              <CalendarDays size={15} color={COLORS.primary} />
              <Text style={styles.eventDetailText}>
                Event date not assigned
              </Text>
            </View>
            <View style={styles.eventDetail}>
              <DoorOpen size={15} color={COLORS.primary} />
              <Text style={styles.eventDetailText}>
                Gate not assigned
              </Text>
            </View>
          </View>

          <View style={styles.eventDivider} />

          <Text style={styles.assignmentLabel}>STAFF ASSIGNMENT</Text>
          <Text style={styles.assignmentValue}>
            Awaiting event assignment
          </Text>
        </LinearGradient>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Event Overview</Text>
            <Text style={styles.sectionSubtitle}>
              Attendance statistics
            </Text>
          </View>
          <Text style={styles.sampleLabel}>SAMPLE</Text>
        </View>

        <View style={styles.statsGrid}>
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <View key={item.label} style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Icon size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel}>{item.label}</Text>
                <Text style={styles.statDetail}>{item.detail}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <Text style={styles.sectionSubtitle}>
              Staff operation tools
            </Text>
          </View>
        </View>

        <View style={styles.actionsGrid}>
          {actions.map((item) => {
            const Icon = item.icon;

            return (
              <Pressable
                key={item.title}
                style={({ pressed }) => [
                  styles.actionCard,
                  pressed && styles.pressed,
                ]}
                onPress={() =>
                  handleAction(item.title, item.route)
                }
              >
                <View
                  style={[
                    styles.actionIcon,
                    { backgroundColor: `${item.color}18` },
                  ]}
                >
                  <Icon size={22} color={item.color} />
                </View>

                <View style={styles.actionInfo}>
                  <Text style={styles.actionTitle}>{item.title}</Text>
                  <Text style={styles.actionDescription}>
                    {item.description}
                  </Text>
                </View>

                <ChevronRight
                  size={18}
                  color={COLORS.textMuted}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <Text style={styles.sectionSubtitle}>
              Latest ticket validation
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/staff/scan-history")}
          >
            <Text style={styles.viewAll}>View All</Text>
          </Pressable>
        </View>

        <View style={styles.emptyActivity}>
          <View style={styles.emptyIcon}>
            <History size={24} color={COLORS.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No activity yet</Text>
          <Text style={styles.emptyDescription}>
            Ticket scanning activity will appear here.
          </Text>
        </View>

        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={18} color={COLORS.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>

        <Text style={styles.footer}>
          KLIKKPAS STAFF PORTAL · PREVIEW
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 7,
  },
  greeting: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 5,
  },
  profileButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  demoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.09)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    marginBottom: 18,
  },
  demoText: {
    color: COLORS.primaryLight,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  eventCard: {
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    marginBottom: 28,
  },
  eventTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  eventIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "rgba(214,180,106,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },
  eventBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(214,180,106,0.12)",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  eventBadgeText: {
    color: COLORS.primaryLight,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  eventLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  eventName: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 7,
    marginBottom: 17,
  },
  eventDetails: {
    gap: 11,
  },
  eventDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  eventDetailText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  eventDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginVertical: 17,
  },
  assignmentLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  assignmentValue: {
    color: COLORS.primaryLight,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 7,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
  sampleLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 29,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 5,
  },
  statDetail: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 4,
  },
  actionsGrid: {
    gap: 10,
    marginBottom: 29,
  },
  actionCard: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
  },
  pressed: {
    opacity: 0.7,
  },
  actionIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  actionDescription: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  viewAll: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  emptyActivity: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    marginBottom: 24,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  emptyDescription: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 6,
    textAlign: "center",
  },
  logoutButton: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.25)",
    backgroundColor: "rgba(239,68,68,0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: "700",
  },
  footer: {
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: "center",
    letterSpacing: 1.3,
    marginTop: 22,
  },
});
