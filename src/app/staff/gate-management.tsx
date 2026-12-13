
import { useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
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
} from "lucide-react-native";
import { COLORS } from "../../constants";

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

export default function GateManagementScreen() {
  const router = useRouter();
  const [expandedGate, setExpandedGate] = useState<string | null>("A");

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
          <Text style={styles.headerTitle}>Gate Management</Text>
          <Text style={styles.headerSubtitle}>
            Event access and staff assignments
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <DoorOpen size={21} color={COLORS.primary} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.demoBanner}>
          <View style={styles.demoIcon}>
            <ShieldCheck size={17} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.demoTitle}>Demo Mode</Text>
            <Text style={styles.demoDescription}>
              Gate information is currently sample data.
            </Text>
          </View>
        </View>

        <View style={styles.eventCard}>
          <Text style={styles.eventLabel}>CURRENT EVENT</Text>
          <Text style={styles.eventName}>Concert Experience</Text>
          <View style={styles.eventLocation}>
            <MapPin size={14} color={COLORS.primary} />
            <Text style={styles.eventLocationText}>
              Main Concert Venue
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Event Gates</Text>
            <Text style={styles.sectionSubtitle}>
              Gate assignments and access information
            </Text>
          </View>
          <View style={styles.gateCount}>
            <Text style={styles.gateCountText}>03 Gates</Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <DoorOpen size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.summaryValue}>3</Text>
            <Text style={styles.summaryLabel}>Total Gates</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <ShieldCheck size={18} color={COLORS.success} />
            </View>
            <Text style={styles.summaryValue}>2</Text>
            <Text style={styles.summaryLabel}>Active Gates</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Users size={18} color={COLORS.primaryLight} />
            </View>
            <Text style={styles.summaryValue}>5</Text>
            <Text style={styles.summaryLabel}>Assigned Staff</Text>
          </View>
        </View>

        <View style={styles.gatesContainer}>
          {gates.map((gate) => {
            const isExpanded = expandedGate === gate.id;
            const percentage =
              gate.capacity > 0
                ? Math.min(
                    (gate.checkedIn / gate.capacity) * 100,
                    100
                  )
                : 0;

            return (
              <View key={gate.id} style={styles.gateCard}>
                <Pressable
                  style={styles.gateHeader}
                  onPress={() =>
                    setExpandedGate(isExpanded ? null : gate.id)
                  }
                >
                  <View style={styles.gateLetter}>
                    <Text style={styles.gateLetterText}>
                      {gate.id}
                    </Text>
                  </View>

                  <View style={styles.gateMainInfo}>
                    <Text style={styles.gateName}>{gate.name}</Text>
                    <View style={styles.gateLocation}>
                      <MapPin size={12} color={COLORS.textMuted} />
                      <Text style={styles.gateLocationText}>
                        {gate.location}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      gate.status === "Active"
                        ? styles.activeBadge
                        : styles.inactiveBadge,
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor:
                            gate.status === "Active"
                              ? COLORS.success
                              : COLORS.textMuted,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            gate.status === "Active"
                              ? COLORS.success
                              : COLORS.textMuted,
                        },
                      ]}
                    >
                      {gate.status}
                    </Text>
                  </View>

                  {isExpanded ? (
                    <ChevronUp
                      size={18}
                      color={COLORS.textSecondary}
                    />
                  ) : (
                    <ChevronDown
                      size={18}
                      color={COLORS.textSecondary}
                    />
                  )}
                </Pressable>

                <View style={styles.gateDivider} />

                <View style={styles.capacitySection}>
                  <View style={styles.capacityHeader}>
                    <Text style={styles.capacityLabel}>
                      Check-in Capacity
                    </Text>
                    <Text style={styles.capacityValue}>
                      {gate.checkedIn.toLocaleString("id-ID")} /{" "}
                      {gate.capacity.toLocaleString("id-ID")}
                    </Text>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${percentage}%` },
                      ]}
                    />
                  </View>

                  <Text style={styles.capacityPercentage}>
                    {percentage.toFixed(0)}% checked in
                  </Text>
                </View>

                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <View style={styles.gateDivider} />

                    <View style={styles.detailSection}>
                      <View style={styles.detailHeading}>
                        <Ticket size={16} color={COLORS.primary} />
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
                        <Users size={16} color={COLORS.primary} />
                        <Text style={styles.detailTitle}>
                          Assigned Staff
                        </Text>
                      </View>

                      {gate.staff.map((staff, index) => (
                        <View key={staff} style={styles.staffItem}>
                          <View style={styles.staffAvatar}>
                            <UserRound
                              size={15}
                              color={COLORS.primary}
                            />
                          </View>
                          <Text style={styles.staffName}>{staff}</Text>
                          <Text style={styles.staffRole}>
                            Staff {index + 1}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <View style={styles.descriptionBox}>
                      <View style={styles.descriptionHeading}>
                        <Clock3 size={14} color={COLORS.textMuted} />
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
              </View>
            );
          })}
        </View>

        <View style={styles.noticeCard}>
          <ShieldCheck size={19} color={COLORS.primary} />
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

        <Text style={styles.footerText}>
          KLIKKPAS STAFF PORTAL · PREVIEW
        </Text>
      </ScrollView>
    </View>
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
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(214,180,106,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 35,
  },
  demoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(214,180,106,0.08)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 14,
    padding: 13,
    gap: 11,
    marginBottom: 18,
  },
  demoIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "rgba(214,180,106,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  demoTitle: {
    color: COLORS.primaryLight,
    fontSize: 12,
    fontWeight: "700",
  },
  demoDescription: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 3,
  },
  eventCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 25,
  },
  eventLabel: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  eventName: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "700",
    marginTop: 9,
  },
  eventLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 9,
  },
  eventLocationText: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  gateCount: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  gateCountText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "700",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 22,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 12,
  },
  summaryIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
  },
  summaryLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 4,
  },
  gatesContainer: {
    gap: 13,
  },
  gateCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    padding: 15,
  },
  gateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  gateLetter: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(214,180,106,0.12)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  gateLetterText: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "800",
  },
  gateMainInfo: {
    flex: 1,
  },
  gateName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  gateLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 5,
  },
  gateLocationText: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  activeBadge: {
    backgroundColor: "rgba(34,197,94,0.09)",
  },
  inactiveBadge: {
    backgroundColor: COLORS.surfaceSecondary,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "700",
  },
  gateDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  capacitySection: {
    gap: 9,
  },
  capacityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  capacityLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  capacityValue: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: "700",
  },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  capacityPercentage: {
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: "right",
  },
  expandedContent: {
    marginTop: 1,
  },
  detailSection: {
    marginBottom: 19,
  },
  detailHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  detailTitle: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
  },
  categoryList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: "rgba(214,180,106,0.10)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  categoryText: {
    color: COLORS.primaryLight,
    fontSize: 10,
    fontWeight: "600",
  },
  staffItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 10,
    padding: 10,
    marginBottom: 7,
    gap: 9,
  },
  staffAvatar: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: "rgba(214,180,106,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  staffName: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: "600",
    flex: 1,
  },
  staffRole: {
    color: COLORS.textMuted,
    fontSize: 9,
  },
  descriptionBox: {
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 11,
    padding: 12,
  },
  descriptionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 7,
  },
  descriptionLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "700",
  },
  descriptionText: {
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 16,
  },
  noticeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    marginTop: 22,
  },
  noticeTitle: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 5,
  },
  noticeDescription: {
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 16,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 27,
  },
});
