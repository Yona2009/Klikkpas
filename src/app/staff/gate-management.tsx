
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ReactNode } from "react";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Users,
  Ticket,
  ChevronDown,
  ChevronUp,
  UserRound,
  Clock3,
  DoorOpen,
  Sparkles,
} from "lucide-react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const T = {
  background: "#050507",
  surface: "rgba(255,255,255,0.045)",
  surfaceLight: "rgba(255,255,255,0.065)",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  goldSoft: "rgba(214,180,106,0.12)",
  border: "rgba(255,255,255,0.085)",
  borderGold: "rgba(214,180,106,0.25)",
  text: "#F5F1E8",
  secondary: "#B6B0A4",
  muted: "#77736B",
  success: "#65C995",
  danger: "#D98282",
};

const gates = [
  {
    id: "A",
    name: "Gate A",
    location: "Main Entrance",
    status: "Active",
    categories: ["VIP", "VVIP"],
    staff: ["Staff Member 01", "Staff Member 02"],
    capacity: 2000,
    checkedIn: 1250,
    description: "Pintu masuk khusus pemegang tiket VIP dan VVIP.",
  },
  {
    id: "B",
    name: "Gate B",
    location: "East Entrance",
    status: "Active",
    categories: ["Regular", "Festival"],
    staff: ["Staff Member 03", "Staff Member 04"],
    capacity: 5000,
    checkedIn: 3200,
    description: "Pintu masuk untuk pemegang tiket Regular dan Festival.",
  },
  {
    id: "C",
    name: "Gate C",
    location: "West Entrance",
    status: "Inactive",
    categories: ["Regular"],
    staff: ["Staff Member 05"],
    capacity: 1500,
    checkedIn: 0,
    description: "Pintu masuk alternatif untuk pemegang tiket Regular.",
  },
];

function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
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
                outputRange: [16, 0],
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

function GlassCard({
  children,
  style,
  radius = 18,
}: {
  children: ReactNode;
  style?: object;
  radius?: number;
}) {
  return (
    <View style={[styles.glassWrapper, { borderRadius: radius }, style]}>
      <BlurView
        intensity={24}
        tint="dark"
        style={[styles.glassBlur, { borderRadius: radius }]}
      >
        <LinearGradient
          colors={[
            "rgba(255,255,255,0.075)",
            "rgba(255,255,255,0.025)",
            "rgba(255,255,255,0.015)",
          ]}
          locations={[0, 0.45, 1]}
          style={[styles.glassGradient, { borderRadius: radius }]}
        >
          {children}
        </LinearGradient>
      </BlurView>
    </View>
  );
}

function SectionHeading({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>
      {right}
    </View>
  );
}

function SummaryCard({
  icon,
  value,
  label,
  accent,
  delay,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  accent?: string;
  delay: number;
}) {
  return (
    <Reveal delay={delay} style={{ flex: 1 }}>
      <GlassCard style={styles.summaryCard} radius={16}>
        <View style={styles.summaryIcon}>{icon}</View>
        <Text style={[styles.summaryValue, accent ? { color: accent } : null]}>
          {value}
        </Text>
        <Text style={styles.summaryLabel}>{label}</Text>
      </GlassCard>
    </Reveal>
  );
}

export default function GateManagementScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [expandedGate, setExpandedGate] = useState<string | null>("A");

  const activeGates = gates.filter((gate) => gate.status === "Active").length;
  const assignedStaff = gates.reduce(
    (total, gate) => total + gate.staff.length,
    0
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          onPress={() => router.back()}
        >
          <ArrowLeft size={19} color={T.text} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Gate Management</Text>
          <Text style={styles.headerSubtitle}>
            Event access and staff assignments
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <DoorOpen size={20} color={T.gold} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 115 + insets.bottom },
        ]}
      >
        <Reveal delay={50}>
          <View style={styles.demoBanner}>
            <LinearGradient
              colors={[
                "rgba(214,180,106,0.17)",
                "rgba(214,180,106,0.035)",
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.demoGradient}
            >
              <View style={styles.demoIcon}>
                <ShieldCheck size={17} color={T.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.demoTitleRow}>
                  <Text style={styles.demoTitle}>Demo Mode</Text>
                  <View style={styles.previewBadge}>
                    <Text style={styles.previewBadgeText}>PREVIEW</Text>
                  </View>
                </View>
                <Text style={styles.demoDescription}>
                  Gate information is currently sample data.
                </Text>
              </View>
              <Sparkles size={16} color={T.gold} />
            </LinearGradient>
          </View>
        </Reveal>

        <Reveal delay={100}>
          <GlassCard style={styles.eventCard}>
            <View style={styles.eventTopRow}>
              <View style={styles.eventIcon}>
                <Ticket size={18} color={T.gold} />
              </View>
              <Text style={styles.eventLabel}>CURRENT EVENT</Text>
              <View style={styles.eventLiveBadge}>
                <View style={styles.eventLiveDot} />
                <Text style={styles.eventLiveText}>SAMPLE</Text>
              </View>
            </View>

            <Text style={styles.eventName}>Concert Experience</Text>

            <View style={styles.eventLocation}>
              <MapPin size={14} color={T.gold} />
              <Text style={styles.eventLocationText}>
                Main Concert Venue
              </Text>
            </View>

            <View style={styles.eventBottomLine} />
            <Text style={styles.eventBottomText}>
              STAFF ACCESS OVERVIEW
            </Text>
          </GlassCard>
        </Reveal>

        <Reveal delay={150}>
          <SectionHeading
            title="Gate Overview"
            subtitle="A quick look at event access points"
            right={
              <View style={styles.gateCount}>
                <Text style={styles.gateCountText}>
                  {String(gates.length).padStart(2, "0")} GATES
                </Text>
              </View>
            }
          />
        </Reveal>

        <View style={styles.summaryRow}>
          <SummaryCard
            delay={180}
            icon={<DoorOpen size={17} color={T.gold} />}
            value={String(gates.length)}
            label="Total Gates"
          />
          <SummaryCard
            delay={230}
            icon={<ShieldCheck size={17} color={T.success} />}
            value={String(activeGates)}
            label="Active Gates"
            accent={T.success}
          />
          <SummaryCard
            delay={280}
            icon={<Users size={17} color={T.goldLight} />}
            value={String(assignedStaff)}
            label="Assigned Staff"
          />
        </View>

        <Reveal delay={300}>
          <SectionHeading
            title="Event Gates"
            subtitle="Gate assignments and access information"
          />
        </Reveal>

        <View style={styles.gatesContainer}>
          {gates.map((gate, index) => {
            const isExpanded = expandedGate === gate.id;
            const percentage =
              gate.capacity > 0
                ? Math.min((gate.checkedIn / gate.capacity) * 100, 100)
                : 0;
            const isActive = gate.status === "Active";

            return (
              <Reveal key={gate.id} delay={330 + index * 80}>
                <GlassCard style={styles.gateCard}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.gateHeader,
                      pressed && styles.pressed,
                    ]}
                    onPress={() =>
                      setExpandedGate(isExpanded ? null : gate.id)
                    }
                  >
                    <LinearGradient
                      colors={[
                        "rgba(214,180,106,0.20)",
                        "rgba(214,180,106,0.055)",
                      ]}
                      style={styles.gateLetter}
                    >
                      <Text style={styles.gateLetterText}>{gate.id}</Text>
                    </LinearGradient>

                    <View style={styles.gateMainInfo}>
                      <Text style={styles.gateName}>{gate.name}</Text>
                      <View style={styles.gateLocation}>
                        <MapPin size={11} color={T.muted} />
                        <Text style={styles.gateLocationText}>
                          {gate.location}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        isActive ? styles.activeBadge : styles.inactiveBadge,
                      ]}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor: isActive ? T.success : T.muted,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          { color: isActive ? T.success : T.muted },
                        ]}
                      >
                        {gate.status}
                      </Text>
                    </View>

                    {isExpanded ? (
                      <ChevronUp size={17} color={T.secondary} />
                    ) : (
                      <ChevronDown size={17} color={T.secondary} />
                    )}
                  </Pressable>

                  <View style={styles.gateDivider} />

                  <View style={styles.capacitySection}>
                    <View style={styles.capacityHeader}>
                      <View>
                        <Text style={styles.capacityLabel}>
                          Check-in Capacity
                        </Text>
                        <Text style={styles.capacityValue}>
                          {gate.checkedIn.toLocaleString("id-ID")}{" "}
                          <Text style={styles.capacityTotal}>
                            / {gate.capacity.toLocaleString("id-ID")}
                          </Text>
                        </Text>
                      </View>

                      <Text style={styles.capacityPercentage}>
                        {percentage.toFixed(0)}%
                      </Text>
                    </View>

                    <View style={styles.progressTrack}>
                      <LinearGradient
                        colors={[T.gold, T.goldLight]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[
                          styles.progressFill,
                          { width: `${percentage}%` },
                        ]}
                      />
                    </View>

                    <Text style={styles.capacityCaption}>
                      Checked-in attendees
                    </Text>
                  </View>

                  {isExpanded && (
                    <View style={styles.expandedContent}>
                      <View style={styles.gateDivider} />

                      <View style={styles.detailSection}>
                        <View style={styles.detailHeading}>
                          <View style={styles.detailIcon}>
                            <Ticket size={14} color={T.gold} />
                          </View>
                          <Text style={styles.detailTitle}>
                            Accepted Ticket Categories
                          </Text>
                        </View>

                        <View style={styles.categoryList}>
                          {gate.categories.map((category) => (
                            <View
                              key={category}
                              style={styles.categoryBadge}
                            >
                              <Text style={styles.categoryText}>
                                {category}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>

                      <View style={styles.detailSection}>
                        <View style={styles.detailHeading}>
                          <View style={styles.detailIcon}>
                            <Users size={14} color={T.gold} />
                          </View>
                          <Text style={styles.detailTitle}>
                            Assigned Staff
                          </Text>
                          <View style={styles.staffCount}>
                            <Text style={styles.staffCountText}>
                              {gate.staff.length}
                            </Text>
                          </View>
                        </View>

                        {gate.staff.map((staff, staffIndex) => (
                          <View key={staff} style={styles.staffItem}>
                            <View style={styles.staffAvatar}>
                              <UserRound size={15} color={T.gold} />
                            </View>
                            <Text style={styles.staffName}>{staff}</Text>
                            <Text style={styles.staffRole}>
                              Staff {staffIndex + 1}
                            </Text>
                          </View>
                        ))}
                      </View>

                      <View style={styles.descriptionBox}>
                        <View style={styles.descriptionHeading}>
                          <Clock3 size={13} color={T.gold} />
                          <Text style={styles.descriptionLabel}>
                            Gate Information
                          </Text>
                        </View>
                        <Text style={styles.descriptionText}>
                          {gate.description}
                        </Text>
                      </View>
                    </View>
                  )}
                </GlassCard>
              </Reveal>
            );
          })}
        </View>

        <Reveal delay={600}>
          <View style={styles.noticeCard}>
            <View style={styles.noticeIcon}>
              <ShieldCheck size={17} color={T.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.noticeTitle}>
                Gate Access Restrictions
              </Text>
              <Text style={styles.noticeDescription}>
                Staff can only validate ticket categories assigned to
                their gate. Actual access restrictions will be enforced
                after backend integration.
              </Text>
            </View>
          </View>
        </Reveal>

        <Text style={styles.footerText}>
          KLIKKPAS STAFF PORTAL · PREVIEW
        </Text>
        <Text style={styles.footerVersion}>GATE MANAGEMENT</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: T.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 12,
    backgroundColor: T.background,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: T.surfaceLight,
    borderWidth: 1,
    borderColor: T.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.98 }],
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: T.text,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    color: T.muted,
    fontSize: 10,
    marginTop: 4,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 5,
  },
  demoBanner: {
    borderRadius: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.borderGold,
    marginBottom: 17,
  },
  demoGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    gap: 11,
  },
  demoIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  demoTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  demoTitle: {
    color: T.goldLight,
    fontSize: 12,
    fontWeight: "700",
  },
  previewBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "rgba(214,180,106,0.13)",
  },
  previewBadgeText: {
    color: T.gold,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  demoDescription: {
    color: T.secondary,
    fontSize: 10,
    marginTop: 4,
  },
  glassWrapper: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.border,
    backgroundColor: T.surface,
  },
  glassBlur: {
    overflow: "hidden",
  },
  glassGradient: {
    padding: 17,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.025)",
  },
  eventCard: {
    marginBottom: 26,
    borderColor: T.borderGold,
  },
  eventTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  eventIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  eventLabel: {
    flex: 1,
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  eventLiveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    backgroundColor: "rgba(214,180,106,0.09)",
  },
  eventLiveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: T.gold,
  },
  eventLiveText: {
    color: T.gold,
    fontSize: 8,
    fontWeight: "700",
  },
  eventName: {
    color: T.text,
    fontSize: 20,
    fontWeight: "700",
    marginTop: 15,
    letterSpacing: -0.5,
  },
  eventLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 9,
  },
  eventLocationText: {
    color: T.secondary,
    fontSize: 11,
  },
  eventBottomLine: {
    height: 1,
    backgroundColor: T.border,
    marginTop: 18,
    marginBottom: 12,
  },
  eventBottomText: {
    color: T.muted,
    fontSize: 8,
    letterSpacing: 1.3,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    color: T.text,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: T.muted,
    fontSize: 10,
    marginTop: 5,
  },
  gateCount: {
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.borderGold,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  gateCountText: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 27,
  },
  summaryCard: {
    minHeight: 112,
    padding: 11,
  },
  summaryIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  summaryValue: {
    color: T.text,
    fontSize: 20,
    fontWeight: "800",
  },
  summaryLabel: {
    color: T.muted,
    fontSize: 9,
    marginTop: 4,
  },
  gatesContainer: {
    gap: 13,
  },
  gateCard: {
    padding: 0,
    borderRadius: 17,
  },
  gateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 14,
  },
  gateLetter: {
    width: 41,
    height: 41,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: T.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  gateLetterText: {
    color: T.goldLight,
    fontSize: 17,
    fontWeight: "800",
  },
  gateMainInfo: {
    flex: 1,
  },
  gateName: {
    color: T.text,
    fontSize: 13,
    fontWeight: "700",
  },
  gateLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 5,
  },
  gateLocationText: {
    color: T.muted,
    fontSize: 9,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 7,
  },
  activeBadge: {
    backgroundColor: "rgba(101,201,149,0.10)",
  },
  inactiveBadge: {
    backgroundColor: "rgba(255,255,255,0.055)",
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 8,
    fontWeight: "700",
  },
  gateDivider: {
    height: 1,
    backgroundColor: T.border,
    marginHorizontal: 14,
  },
  capacitySection: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 9,
  },
  capacityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  capacityLabel: {
    color: T.secondary,
    fontSize: 10,
  },
  capacityValue: {
    color: T.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 5,
  },
  capacityTotal: {
    color: T.muted,
    fontWeight: "500",
  },
  capacityPercentage: {
    color: T.goldLight,
    fontSize: 13,
    fontWeight: "800",
  },
  progressTrack: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.075)",
    borderRadius: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  capacityCaption: {
    color: T.muted,
    fontSize: 9,
    textAlign: "right",
  },
  expandedContent: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  detailSection: {
    marginTop: 17,
  },
  detailHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 11,
  },
  detailIcon: {
    width: 27,
    height: 27,
    borderRadius: 8,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  detailTitle: {
    color: T.text,
    fontSize: 10,
    fontWeight: "700",
    flex: 1,
  },
  categoryList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.borderGold,
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  categoryText: {
    color: T.goldLight,
    fontSize: 10,
    fontWeight: "600",
  },
  staffCount: {
    width: 22,
    height: 22,
    borderRadius: 7,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  staffCountText: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "700",
  },
  staffItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.045)",
    borderRadius: 10,
    padding: 9,
    marginBottom: 7,
    gap: 9,
  },
  staffAvatar: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  staffName: {
    color: T.text,
    fontSize: 10,
    fontWeight: "600",
    flex: 1,
  },
  staffRole: {
    color: T.muted,
    fontSize: 9,
  },
  descriptionBox: {
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: 11,
    padding: 12,
    marginTop: 17,
  },
  descriptionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 8,
  },
  descriptionLabel: {
    color: T.secondary,
    fontSize: 10,
    fontWeight: "700",
  },
  descriptionText: {
    color: T.muted,
    fontSize: 10,
    lineHeight: 16,
  },
  noticeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    backgroundColor: "rgba(214,180,106,0.055)",
    borderWidth: 1,
    borderColor: T.borderGold,
    borderRadius: 14,
    padding: 14,
    marginTop: 22,
  },
  noticeIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeTitle: {
    color: T.text,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 5,
  },
  noticeDescription: {
    color: T.secondary,
    fontSize: 10,
    lineHeight: 16,
  },
  footerText: {
    color: T.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 27,
  },
  footerVersion: {
    color: "#514D46",
    fontSize: 8,
    letterSpacing: 1.2,
    textAlign: "center",
    marginTop: 6,
  },
});