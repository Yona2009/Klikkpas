
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  History,
  Search,
  ShieldAlert,
  Ticket,
  X,
  XCircle,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { COLORS } from "../../constants";
import {
  getScanHistory,
  type ScanRecord,
  type ScanStatus,
} from "../../utils/ticketStorage";

/* ================================================================== */
/* Theme & data                                                        */
/* ================================================================== */

const T = {
  bg: "#050507",
  surface: "#0B0B12",
  gold: "#D4AF37",
  goldLight: "#F5D77A",
  goldDeep: "#B8912A",
  text: "#FFFFFF",
  secondary: "rgba(235,235,245,0.62)",
  tertiary: "rgba(235,235,245,0.36)",
  separator: "rgba(255,255,255,0.1)",
  glassBorder: "rgba(255,255,255,0.14)",
  glassTop: "rgba(255,255,255,0.28)",
  borderGold: "rgba(212,175,55,0.4)",
};

const filters = ["All", "Valid", "Invalid", "Already Used"] as const;

type FilterType = (typeof filters)[number];

function getStatusColor(status: ScanStatus) {
  if (status === "Valid") return COLORS.success;
  if (status === "Invalid") return COLORS.danger;
  return COLORS.warning;
}

function getStatusIcon(status: ScanStatus): LucideIcon {
  if (status === "Valid") return CheckCircle2;
  if (status === "Invalid") return XCircle;
  return ShieldAlert;
}

function formatRecordTime(timestamp: string) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatRecordDate(timestamp: string) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "Unknown Date";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (first: Date, second: Date) =>
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate();

  if (isSameDay(date, today)) return "Today";
  if (isSameDay(date, yesterday)) return "Yesterday";

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function todayLabel() {
  return new Date()
    .toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .toUpperCase();
}

/* ================================================================== */
/* Primitives                                                          */
/* ================================================================== */

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function Glass({
  children,
  style,
  radius = 22,
  intensity = 45,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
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
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  label?: string;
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
      onPress={onPress}
      onPressIn={() => animate(0.96)}
      onPressOut={() => animate(1)}
      style={[style, { transform: [{ scale }] }]}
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
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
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

/* ================================================================== */
/* Navigation                                                          */
/* ================================================================== */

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
          Scan History
        </Animated.Text>

        <Glass radius={20} intensity={50} style={styles.navBtn}>
          <History size={18} color={T.goldLight} />
        </Glass>
      </View>
    </View>
  );
}

/* ================================================================== */
/* Page header                                                         */
/* ================================================================== */

function LargeTitle() {
  return (
    <View style={styles.largeWrap}>
      <View style={styles.eyebrowRow}>
        <PingDot size={7} />
        <Text style={styles.eyebrow}>
          STAFF PORTAL · {todayLabel()}
        </Text>
      </View>

      <Text style={styles.largeTitle}>Scan History</Text>

      <Text style={styles.subtitle}>
        Review and monitor ticket validation activity.
      </Text>
    </View>
  );
}

/* ================================================================== */
/* Local mode banner                                                   */
/* ================================================================== */

function ModeBanner() {
  return (
    <Glass radius={16} intensity={40} style={styles.modeBanner}>
      <ActivityIndicator
        size="small"
        color={T.goldLight}
        style={styles.modeIndicator}
      />

      <Text style={styles.modeText} numberOfLines={1}>
        LOCAL DATA · Stored scan records
      </Text>

      <PingDot size={6} />
    </Glass>
  );
}

/* ================================================================== */
/* Summary                                                             */
/* ================================================================== */

function SummaryCard({
  total,
  valid,
  invalid,
  used,
}: {
  total: number;
  valid: number;
  invalid: number;
  used: number;
}) {
  const items = [
    {
      label: "Valid",
      value: valid,
      icon: CheckCircle2,
      color: COLORS.success,
    },
    {
      label: "Invalid",
      value: invalid,
      icon: XCircle,
      color: COLORS.danger,
    },
    {
      label: "Already Used",
      value: used,
      icon: ShieldAlert,
      color: COLORS.warning,
    },
  ];

  return (
    <Glass radius={26} intensity={45} style={styles.summaryCard}>
      <View style={styles.summaryHeader}>
        <View>
          <Text style={styles.summaryLabel}>TOTAL SCANS</Text>
          <Text style={styles.summaryValue}>
            {total.toLocaleString("id-ID")}
          </Text>
          <Text style={styles.summaryDescription}>
            All recorded validation attempts
          </Text>
        </View>

        <View style={styles.summaryIcon}>
          <Ticket size={23} color={T.goldLight} />
        </View>
      </View>

      <View style={styles.summaryDivider} />

      <View style={styles.summaryStats}>
        {items.map((item, index) => {
          const Icon = item.icon;

          return (
            <View
              key={item.label}
              style={[
                styles.summaryStat,
                index > 0 && styles.summaryStatDivider,
              ]}
            >
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: `${item.color}1F`,
                    borderColor: `${item.color}55`,
                  },
                ]}
              >
                <Icon size={15} color={item.color} />
              </View>

              <Text style={styles.statValue}>
                {item.value.toLocaleString("id-ID")}
              </Text>

              <Text style={styles.statLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </Glass>
  );
}

/* ================================================================== */
/* Section header                                                      */
/* ================================================================== */

function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderText}>
        <Text style={styles.sectionTitle}>{title}</Text>

        {subtitle ? (
          <Text style={styles.sectionSubtitle}>{subtitle}</Text>
        ) : null}
      </View>

      {action}
    </View>
  );
}

/* ================================================================== */
/* Search                                                              */
/* ================================================================== */

function SearchBar({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <Glass radius={16} intensity={35} style={styles.searchContainer}>
      <Search size={18} color={T.tertiary} />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search ticket code, category, gate..."
        placeholderTextColor={T.tertiary}
        style={styles.searchInput}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />

      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText("")}
          hitSlop={10}
          style={styles.clearSearch}
        >
          <X size={16} color={T.secondary} />
        </Pressable>
      ) : null}
    </Glass>
  );
}

/* ================================================================== */
/* Filters                                                             */
/* ================================================================== */

function FilterSection({
  activeFilter,
  onChange,
}: {
  activeFilter: FilterType;
  onChange: (filter: FilterType) => void;
}) {
  return (
    <View>
      <View style={styles.filterHeader}>
        <Filter size={15} color={T.goldLight} />
        <Text style={styles.filterTitle}>Filter Status</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      >
        {filters.map((filter) => {
          const active = activeFilter === filter;

          return (
            <PressScale
              key={filter}
              label={`Filter ${filter}`}
              onPress={() => onChange(filter)}
            >
              <View
                style={[
                  styles.filterButton,
                  active && styles.filterButtonActive,
                ]}
              >
                {active ? (
                  <LinearGradient
                    colors={[
                      "rgba(212,175,55,0.2)",
                      "rgba(212,175,55,0.07)",
                    ]}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}

                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </View>
            </PressScale>
          );
        })}
      </ScrollView>
    </View>
  );
}

/* ================================================================== */
/* Record card                                                         */
/* ================================================================== */

function RecordCard({ record }: { record: ScanRecord }) {
  const color = getStatusColor(record.status);
  const Icon = getStatusIcon(record.status);

  return (
    <Glass radius={21} intensity={40} style={styles.recordCard}>
      <View style={styles.recordTop}>
        <View style={styles.recordTicketIcon}>
          <Ticket size={18} color={T.goldLight} />
        </View>

        <View style={styles.recordMain}>
          <Text style={styles.recordCode} numberOfLines={1}>
            {record.code}
          </Text>

          <Text style={styles.recordEvent} numberOfLines={1}>
            {record.event}
          </Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: `${color}1F`,
              borderColor: `${color}55`,
            },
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
          <Text style={styles.detailValue} numberOfLines={1}>
            {record.category || "—"}
          </Text>
        </View>

        <View style={styles.recordDetail}>
          <Text style={styles.detailLabel}>GATE</Text>
          <Text style={styles.detailValue} numberOfLines={1}>
            {record.gate || "—"}
          </Text>
        </View>

        <View style={styles.recordDetail}>
          <Text style={styles.detailLabel}>TIME</Text>
          <Text style={styles.detailValue}>
            {formatRecordTime(record.timestamp)}
          </Text>
        </View>
      </View>

      <View style={styles.recordDate}>
        <CalendarDays size={12} color={T.gold} />
        <Text style={styles.recordDateText}>
          {formatRecordDate(record.timestamp)}
        </Text>
      </View>
    </Glass>
  );
}

/* ================================================================== */
/* Loading & empty states                                              */
/* ================================================================== */

function LoadingState() {
  return (
    <Glass radius={22} intensity={40} style={styles.loadingState}>
      <ActivityIndicator size="small" color={T.goldLight} />

      <Text style={styles.loadingText}>
        Loading scan history...
      </Text>
    </Glass>
  );
}

function EmptyState({
  hasRecords,
  onReset,
}: {
  hasRecords: boolean;
  onReset: () => void;
}) {
  return (
    <Glass radius={24} intensity={40} style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        {hasRecords ? (
          <Search size={24} color={T.goldLight} />
        ) : (
          <History size={24} color={T.goldLight} />
        )}
      </View>

      <Text style={styles.emptyTitle}>
        {hasRecords ? "No Records Found" : "No Scan History Yet"}
      </Text>

      <Text style={styles.emptyDescription}>
        {hasRecords
          ? "Try another search term or filter."
          : "Ticket validation activity will appear here after Staff starts checking tickets."}
      </Text>

      {hasRecords ? (
        <PressScale
          label="Reset Filters"
          onPress={onReset}
          style={styles.resetButton}
        >
          <X size={14} color={T.goldLight} />
          <Text style={styles.resetButtonText}>Reset Filters</Text>
        </PressScale>
      ) : null}
    </Glass>
  );
}

/* ================================================================== */
/* Security note                                                       */
/* ================================================================== */

function SecurityNote() {
  return (
    <Glass radius={17} intensity={35} style={styles.securityNote}>
      <ShieldAlert size={17} color={T.goldLight} />

      <Text style={styles.securityText}>
        Scan records are stored locally on this device. Server
        synchronization will require backend integration.
      </Text>

      <PingDot size={6} />
    </Glass>
  );
}

/* ================================================================== */
/* Screen                                                              */
/* ================================================================== */

export default function StaffScanHistoryScreen() {
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [scanRecords, setScanRecords] = useState<ScanRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);

    try {
      const records = await getScanHistory();
      setScanRecords(records);
    } catch (error) {
      console.error("Failed to load scan history:", error);
      setScanRecords([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const filteredRecords = useMemo(() => {
    return scanRecords.filter((record) => {
      const matchesFilter =
        activeFilter === "All" || record.status === activeFilter;

      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        !query ||
        record.code.toLowerCase().includes(query) ||
        record.category.toLowerCase().includes(query) ||
        record.gate.toLowerCase().includes(query) ||
        record.event.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery, scanRecords]);

  const validCount = scanRecords.filter(
    (item) => item.status === "Valid",
  ).length;

  const invalidCount = scanRecords.filter(
    (item) => item.status === "Invalid",
  ).length;

  const usedCount = scanRecords.filter(
    (item) => item.status === "Already Used",
  ).length;

  const ambientShift = scrollY.interpolate({
    inputRange: [0, 500],
    outputRange: [0, -160],
    extrapolate: "clamp",
  });

  const resetFilters = () => {
    setSearchQuery("");
    setActiveFilter("All");
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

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
          paddingBottom: insets.bottom + 140,
        }}
      >
        {/* Page title */}
        <Reveal style={styles.pad}>
          <LargeTitle />
        </Reveal>

        {/* Local mode */}
        <Reveal delay={100} style={[styles.pad, styles.block]}>
          <ModeBanner />
        </Reveal>

        {/* Summary */}
        <Reveal style={[styles.pad, styles.block]}>
          <SectionHeader
            title="Overview"
            subtitle="Ticket validation statistics"
          />

          <SummaryCard
            total={scanRecords.length}
            valid={validCount}
            invalid={invalidCount}
            used={usedCount}
          />
        </Reveal>

        {/* Records */}
        <Reveal style={[styles.pad, styles.block]}>
          <SectionHeader
            title="Scan Records"
            subtitle="Review ticket validation activity"
            action={
              <View style={styles.recordCount}>
                <Text style={styles.recordCountText}>
                  {filteredRecords.length.toLocaleString("id-ID")} Records
                </Text>
              </View>
            }
          />

          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          <View style={styles.filterSpacing}>
            <FilterSection
              activeFilter={activeFilter}
              onChange={setActiveFilter}
            />
          </View>

          <View style={styles.recordsList}>
            {isLoading ? (
              <LoadingState />
            ) : filteredRecords.length > 0 ? (
              filteredRecords.map((record) => (
                <RecordCard key={record.id} record={record} />
              ))
            ) : (
              <EmptyState
                hasRecords={scanRecords.length > 0}
                onReset={resetFilters}
              />
            )}
          </View>
        </Reveal>

        {/* Security note */}
        <Reveal style={styles.pad}>
          <SecurityNote />
        </Reveal>

        <Text style={styles.footer}>
          KLIKKPAS STAFF PORTAL · LOCAL VALIDATION
        </Text>
      </Animated.ScrollView>

      <NavBar scrollY={scrollY} />
    </View>
  );
}

/* ================================================================== */
/* Styles                                                              */
/* ================================================================== */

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

  /* Navigation */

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

  /* Large title */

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

  /* Local mode */

  modeBanner: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
  },

  modeIndicator: {
    transform: [{ scale: 0.75 }],
  },

  modeText: {
    flex: 1,
    color: T.goldLight,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },

  /* Section header */

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },

  sectionHeaderText: {
    flex: 1,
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

  /* Summary */

  summaryCard: {
    padding: 18,
  },

  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  summaryLabel: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4,
  },

  summaryValue: {
    color: T.text,
    fontSize: 34,
    fontWeight: "800",
    marginTop: 7,
  },

  summaryDescription: {
    color: T.secondary,
    fontSize: 10,
    marginTop: 4,
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "rgba(212,175,55,0.13)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },

  summaryDivider: {
    height: 1,
    backgroundColor: T.separator,
    marginVertical: 18,
  },

  summaryStats: {
    flexDirection: "row",
  },

  summaryStat: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },

  summaryStatDivider: {
    borderLeftWidth: 1,
    borderLeftColor: T.separator,
  },

  statIcon: {
    width: 31,
    height: 31,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  statValue: {
    color: T.text,
    fontSize: 17,
    fontWeight: "800",
  },

  statLabel: {
    color: T.secondary,
    fontSize: 9,
    fontWeight: "600",
  },

  /* Record count */

  recordCount: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "rgba(212,175,55,0.08)",
    borderWidth: 1,
    borderColor: T.borderGold,
  },

  recordCountText: {
    color: T.goldLight,
    fontSize: 9,
    fontWeight: "700",
  },

  /* Search */

  searchContainer: {
    minHeight: 51,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    color: T.text,
    fontSize: 11,
    height: 49,
  },

  clearSearch: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },

  /* Filters */

  filterSpacing: {
    marginTop: 20,
    marginBottom: 5,
  },

  filterHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },

  filterTitle: {
    color: T.secondary,
    fontSize: 11,
    fontWeight: "700",
  },

  filterContainer: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 17,
  },

  filterButton: {
    overflow: "hidden",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: T.glassBorder,
  },

  filterButtonActive: {
    borderColor: T.borderGold,
    backgroundColor: "rgba(212,175,55,0.1)",
  },

  filterText: {
    color: T.secondary,
    fontSize: 10,
    fontWeight: "700",
  },

  filterTextActive: {
    color: T.goldLight,
  },

  /* Records */

  recordsList: {
    gap: 12,
  },

  recordCard: {
    padding: 15,
  },

  recordTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  recordTicketIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: "rgba(212,175,55,0.12)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.24)",
    alignItems: "center",
    justifyContent: "center",
  },

  recordMain: {
    flex: 1,
    minWidth: 0,
  },

  recordCode: {
    color: T.text,
    fontSize: 11,
    fontWeight: "800",
  },

  recordEvent: {
    color: T.secondary,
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
    borderWidth: 1,
  },

  statusText: {
    fontSize: 8,
    fontWeight: "800",
  },

  recordDivider: {
    height: 1,
    backgroundColor: T.separator,
    marginVertical: 14,
  },

  recordDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  recordDetail: {
    flex: 1,
    minWidth: 0,
  },

  detailLabel: {
    color: T.tertiary,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.8,
  },

  detailValue: {
    color: T.secondary,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 6,
  },

  recordDate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 14,
  },

  recordDateText: {
    color: T.secondary,
    fontSize: 9,
  },

  /* Loading */

  loadingState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 35,
    gap: 12,
  },

  loadingText: {
    color: T.secondary,
    fontSize: 11,
  },

  /* Empty state */

  emptyState: {
    alignItems: "center",
    paddingVertical: 30,
    paddingHorizontal: 22,
  },

  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "rgba(212,175,55,0.12)",
    borderWidth: 1,
    borderColor: T.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: T.text,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 15,
  },

  emptyDescription: {
    color: T.secondary,
    fontSize: 10,
    marginTop: 7,
    textAlign: "center",
    lineHeight: 17,
  },

  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 11,
    backgroundColor: "rgba(212,175,55,0.12)",
    borderWidth: 1,
    borderColor: T.borderGold,
    marginTop: 17,
  },

  resetButtonText: {
    color: T.goldLight,
    fontSize: 10,
    fontWeight: "800",
  },

  /* Security note */

  securityNote: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  securityText: {
    flex: 1,
    color: T.secondary,
    fontSize: 9,
    lineHeight: 15,
  },

  /* Footer */

  footer: {
    color: T.tertiary,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.4,
    textAlign: "center",
    marginTop: 25,
    marginBottom: 10,
  },
});
