import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Search,
  ShieldAlert,
  Ticket,
  XCircle,
} from "lucide-react-native";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { COLORS } from "../../constants";

type ScanStatus = "Valid" | "Invalid" | "Already Used";

type ScanRecord = {
  id: string;
  code: string;
  event: string;
  category: string;
  gate: string;
  time: string;
  date: string;
  status: ScanStatus;
};

const scanRecords: ScanRecord[] = [
  {
    id: "1",
    code: "KLP-2026-0001",
    event: "Concert Experience",
    category: "VIP",
    gate: "Gate A",
    time: "08:42 AM",
    date: "Today",
    status: "Valid",
  },
  {
    id: "2",
    code: "KLP-2026-0002",
    event: "Concert Experience",
    category: "Regular",
    gate: "Gate B",
    time: "08:38 AM",
    date: "Today",
    status: "Invalid",
  },
  {
    id: "3",
    code: "KLP-2026-0003",
    event: "Concert Experience",
    category: "VIP",
    gate: "Gate A",
    time: "08:31 AM",
    date: "Today",
    status: "Already Used",
  },
  {
    id: "4",
    code: "KLP-2026-0004",
    event: "Concert Experience",
    category: "Regular",
    gate: "Gate B",
    time: "08:25 AM",
    date: "Today",
    status: "Valid",
  },
  {
    id: "5",
    code: "KLP-2026-0005",
    event: "Concert Experience",
    category: "Festival",
    gate: "Gate C",
    time: "07:56 AM",
    date: "Today",
    status: "Valid",
  },
  {
    id: "6",
    code: "KLP-2026-0006",
    event: "Concert Experience",
    category: "VIP",
    gate: "Gate A",
    time: "Yesterday",
    date: "Yesterday",
    status: "Already Used",
  },
];

const filters = ["All", "Valid", "Invalid", "Already Used"] as const;

type FilterType = (typeof filters)[number];

function getStatusColor(status: ScanStatus) {
  if (status === "Valid") return COLORS.success;
  if (status === "Invalid") return COLORS.danger;
  return COLORS.warning;
}

function getStatusIcon(status: ScanStatus) {
  if (status === "Valid") return CheckCircle2;
  if (status === "Invalid") return XCircle;
  return ShieldAlert;
}

export default function StaffScanHistoryScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRecords = useMemo(() => {
    return scanRecords.filter((record) => {
      const matchesFilter =
        activeFilter === "All" || record.status === activeFilter;

      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        !query ||
        record.code.toLowerCase().includes(query) ||
        record.category.toLowerCase().includes(query) ||
        record.gate.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const validCount = scanRecords.filter(
    (item) => item.status === "Valid"
  ).length;

  const invalidCount = scanRecords.filter(
    (item) => item.status === "Invalid"
  ).length;

  const usedCount = scanRecords.filter(
    (item) => item.status === "Already Used"
  ).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={21} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Scan History</Text>
            <Text style={styles.headerSubtitle}>
              TICKET VALIDATION RECORDS
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Clock3 size={20} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.demoBanner}>
          <CalendarDays size={16} color={COLORS.primary} />
          <Text style={styles.demoText}>
            DEMO DATA · Sample scan records
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryLabel}>TOTAL SCANS</Text>
              <Text style={styles.summaryValue}>
                {scanRecords.length}
              </Text>
            </View>

            <View style={styles.summaryIcon}>
              <Ticket size={23} color={COLORS.primary} />
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <View style={styles.statDot}>
                <CheckCircle2 size={14} color={COLORS.success} />
              </View>
              <Text style={styles.statValue}>{validCount}</Text>
              <Text style={styles.statLabel}>Valid</Text>
            </View>

            <View style={styles.summaryStat}>
              <View style={styles.statDot}>
                <XCircle size={14} color={COLORS.danger} />
              </View>
              <Text style={styles.statValue}>{invalidCount}</Text>
              <Text style={styles.statLabel}>Invalid</Text>
            </View>

            <View style={styles.summaryStat}>
              <View style={styles.statDot}>
                <ShieldAlert size={14} color={COLORS.warning} />
              </View>
              <Text style={styles.statValue}>{usedCount}</Text>
              <Text style={styles.statLabel}>Already Used</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Scan Records</Text>
            <Text style={styles.sectionSubtitle}>
              Review ticket validation activity
            </Text>
          </View>

          <View style={styles.recordCount}>
            <Text style={styles.recordCountText}>
              {filteredRecords.length} Records
            </Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={18} color={COLORS.textMuted} />

          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search ticket code, category, gate..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.filterHeader}>
          <Filter size={15} color={COLORS.textSecondary} />
          <Text style={styles.filterTitle}>Filter Status</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {filters.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[
                styles.filterButton,
                activeFilter === filter && styles.filterButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === filter && styles.filterTextActive,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.recordsList}>
          {filteredRecords.length > 0 ? (
            filteredRecords.map((record) => {
              const color = getStatusColor(record.status);
              const Icon = getStatusIcon(record.status);

              return (
                <View key={record.id} style={styles.recordCard}>
                  <View style={styles.recordTop}>
                    <View style={styles.recordTicketIcon}>
                      <Ticket size={18} color={COLORS.primary} />
                    </View>

                    <View style={styles.recordMain}>
                      <Text style={styles.recordCode}>
                        {record.code}
                      </Text>
                      <Text style={styles.recordEvent}>
                        {record.event}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: `${color}15` },
                      ]}
                    >
                      <Icon size={12} color={color} />
                      <Text style={[styles.statusText, { color }]}>
                        {record.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.recordDivider} />

                  <View style={styles.recordDetails}>
                    <View style={styles.recordDetail}>
                      <Text style={styles.detailLabel}>CATEGORY</Text>
                      <Text style={styles.detailValue}>
                        {record.category}
                      </Text>
                    </View>

                    <View style={styles.recordDetail}>
                      <Text style={styles.detailLabel}>GATE</Text>
                      <Text style={styles.detailValue}>
                        {record.gate}
                      </Text>
                    </View>

                    <View style={styles.recordDetail}>
                      <Text style={styles.detailLabel}>TIME</Text>
                      <Text style={styles.detailValue}>
                        {record.time}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.recordDate}>
                    <Clock3 size={12} color={COLORS.textMuted} />
                    <Text style={styles.recordDateText}>
                      {record.date}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Search size={27} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No Records Found</Text>
              <Text style={styles.emptyDescription}>
                Try another search term or filter.
              </Text>
              <Pressable
                onPress={() => {
                  setSearchQuery("");
                  setActiveFilter("All");
                }}
                style={styles.resetButton}
              >
                <Text style={styles.resetButtonText}>
                  Reset Filters
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        <View style={styles.securityNote}>
          <ShieldAlert size={17} color={COLORS.primary} />
          <Text style={styles.securityText}>
            These records are sample data. Real scan history will be
            retrieved from the server after backend integration.
          </Text>
        </View>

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
    paddingTop: 12,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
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
    marginLeft: 13,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginTop: 4,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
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
    backgroundColor: "rgba(214,180,106,0.08)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    marginBottom: 18,
  },
  demoText: {
    color: COLORS.primaryLight,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  summaryCard: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 27,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "800",
    marginTop: 7,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 17,
  },
  summaryStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryStat: {
    flex: 1,
    alignItems: "center",
  },
  statDot: {
    marginBottom: 7,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  recordCount: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recordCountText: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: "700",
  },
  searchContainer: {
    height: 49,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 11,
    height: "100%",
  },
  filterHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 19,
    marginBottom: 11,
  },
  filterTitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  filterContainer: {
    gap: 8,
    paddingBottom: 18,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterButtonActive: {
    backgroundColor: "rgba(214,180,106,0.12)",
    borderColor: COLORS.primary,
  },
  filterText: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "700",
  },
  filterTextActive: {
    color: COLORS.primaryLight,
  },
  recordsList: {
    gap: 11,
  },
  recordCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recordTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  recordTicketIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  recordMain: {
    flex: 1,
    marginLeft: 10,
  },
  recordCode: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "800",
  },
  recordEvent: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 9,
  },
  statusText: {
    fontSize: 8,
    fontWeight: "800",
  },
  recordDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 13,
  },
  recordDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  recordDetail: {
    flex: 1,
  },
  detailLabel: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  detailValue: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 6,
  },
  recordDate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 13,
  },
  recordDateText: {
    color: COLORS.textMuted,
    fontSize: 9,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 13,
  },
  emptyDescription: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 6,
    textAlign: "center",
  },
  resetButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "rgba(214,180,106,0.12)",
    marginTop: 15,
  },
  resetButtonText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 13,
    borderRadius: 13,
    backgroundColor: "rgba(214,180,106,0.07)",
    marginTop: 20,
  },
  securityText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 16,
  },
  footer: {
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: "center",
    letterSpacing: 1.2,
    marginTop: 20,
  },
});
