import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { StyleProp, TextStyle, ViewStyle } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Clock3,
  DoorOpen,
  History,
  LogOut,
  MapPin,
  ScanLine,
  ShieldCheck,
  Ticket,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { COLORS } from "../../constants";
import {
  getTickets,
  getScanHistory,
  type StoredTicket,
  type ScanRecord,
} from "../../utils/ticketStorage";

/* ================================================================== */
/* Tema & data                                                         */
/* ================================================================== */

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const TILE_W = (SCREEN_W - 40 - 12) / 2;

const T = {
  bg: "#050507",
  surface: "#0B0B12",
  ink: "#0A0A0A",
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

const ACTIONS: {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  route: string | null;
}[] = [
  {
    title: "Scan Ticket",
    description: "Validate attendee QR",
    icon: ScanLine,
    color: COLORS.primary,
    route: "/staff/scanner",
  },
  {
    title: "Scan History",
    description: "View recent scans",
    icon: History,
    color: "#60A5FA",
    route: "/staff/scan-history",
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
    route: "/staff/gate-management",
  },
];

function todayLabel() {
  const label = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return `STAFF PORTAL · ${label}`.toUpperCase();
}

/* ================================================================== */
/* Primitif                                                            */
/* ================================================================== */

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* Konteks scroll: dipakai Reveal untuk tahu kapan section masuk layar */
const ScrollYContext = createContext<Animated.Value | null>(null);

/* Section yang naik dan memudar saat masuk layar. immediate = langsung saat mount */
function Reveal({
  children,
  style,
  delay = 0,
  immediate = false,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  immediate?: boolean;
}) {
  const scrollY = useContext(ScrollYContext);
  const progress = useRef(new Animated.Value(0)).current;
  const played = useRef(false);
  const top = useRef<number | null>(null);
  const latest = useRef(0);

  const play = useCallback(() => {
    if (played.current) return;
    played.current = true;

    Animated.timing(progress, {
      toValue: 1,
      duration: 620,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [delay, progress]);

  const check = useCallback(
    (value: number) => {
      if (top.current !== null && value + SCREEN_H * 0.92 > top.current) play();
    },
    [play],
  );

  useEffect(() => {
    if (immediate) play();
  }, [immediate, play]);

  useEffect(() => {
    if (!scrollY) return;

    const id = scrollY.addListener(({ value }) => {
      latest.current = value;
      check(value);
    });

    return () => scrollY.removeListener(id);
  }, [scrollY, check]);

  return (
    <Animated.View
      onLayout={(event) => {
        top.current = event.nativeEvent.layout.y;
        check(latest.current);
      }}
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

/* Kaca cair: blur, gradasi terang di atas, dan tepi atas yang lebih terang */
function Glass({
  children,
  style,
  radius = 22,
  intensity = 45,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  intensity?: number;
}) {
  return (
    <View style={[styles.glass, { borderRadius: radius }, style]}>
      <BlurView pointerEvents="none" intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0.12)", "rgba(255,255,255,0.02)", "rgba(255,255,255,0)"]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

/* Tombol iOS: mengecil saat ditekan, memantul saat dilepas */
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

  const to = (value: number) =>
    Animated.spring(scale, {
      toValue: value,
      friction: 7,
      tension: 300,
      useNativeDriver: true,
    }).start();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={() => to(0.96)}
      onPressOut={() => to(1)}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

/* Titik "live" yang berdenyut */
function PingDot({ size = 8, color = T.gold }: { size?: number; color?: string }) {
  const p = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(p, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [p]);

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Animated.View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size,
          backgroundColor: color,
          opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
          transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }],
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

/* Kilau yang melintas perlahan di atas kartu */
function Sheen() {
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(x, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(2600),
        Animated.timing(x, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [x]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.sheen,
        {
          transform: [
            {
              translateX: x.interpolate({
                inputRange: [0, 1],
                outputRange: [-160, SCREEN_W - 40],
              }),
            },
          ],
        },
      ]}
    >
      <LinearGradient
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.14)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

/* Angka yang naik perlahan saat nilainya berubah */
function CountUp({ value, style }: { value: number; style?: StyleProp<TextStyle> }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v)));
    return () => anim.removeListener(id);
  }, [anim]);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, anim]);

  return <Text style={style}>{display.toLocaleString("id-ID")}</Text>;
}

/* Progress bar emas. value: 0 sampai 1 */
function Progress({ value }: { value: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value,
      duration: 1000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, anim]);

  return (
    <View style={styles.progressTrack}>
      <Animated.View
        style={[
          styles.progressFill,
          {
            width: anim.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
          },
        ]}
      >
        <LinearGradient
          colors={[T.goldDeep, T.goldLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

/* ================================================================== */
/* Nav bar: large title iOS                                            */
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
        <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.navTint} />
        <View style={styles.navHairline} />
      </Animated.View>

      <View
        pointerEvents="box-none"
        style={[styles.navRow, { height: insets.top + 56, paddingTop: insets.top }]}
      >
        <Glass radius={20} intensity={50} style={styles.navBtn}>
          <ShieldCheck size={18} color={T.goldLight} />
        </Glass>

        <Animated.Text style={[styles.navTitle, { opacity: titleOpacity }]}>
          Dashboard
        </Animated.Text>

        <PressScale label="Profile" onPress={() => router.push("/staff/profile")}>
          <Glass radius={20} intensity={50} style={styles.navBtn}>
            <UserRound size={18} color={T.text} />
          </Glass>
        </PressScale>
      </View>
    </View>
  );
}

function LargeTitle() {
  return (
    <View style={styles.largeWrap}>
      <View style={styles.eyebrowRow}>
        <PingDot size={7} />
        <Text style={styles.eyebrow}>{todayLabel()}</Text>
      </View>
      <Text style={styles.largeTitle}>Dashboard</Text>
      <Text style={styles.subtitle}>Welcome back, Staff Member</Text>
    </View>
  );
}

/* ================================================================== */
/* Mode lokal                                                          */
/* ================================================================== */

function ModeBanner() {
  return (
    <Glass radius={16} intensity={40} style={styles.modeBanner}>
      <Activity size={15} color={T.goldLight} />
      <Text style={styles.modeText} numberOfLines={1}>
        LOCAL MODE · Showing tickets stored on this device
      </Text>
      <PingDot size={6} />
    </Glass>
  );
}

/* ================================================================== */
/* Event overview                                                      */
/* ================================================================== */

function MetaItem({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <View style={styles.metaItem}>
      <Icon size={14} color={T.gold} />
      <Text style={styles.metaText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

function EventHero({ ticket }: { ticket?: StoredTicket }) {
  return (
    <View style={styles.heroShadow}>
      <LinearGradient
        colors={["#3A2D14", "#17140D", "#0A0A0C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Sheen />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ticket size={20} color={T.goldLight} />
          </View>

          <Glass radius={14} intensity={40} style={styles.heroBadge}>
            <PingDot size={6} />
            <Text style={styles.heroBadgeText}>
              {ticket ? "TICKET DATA" : "NO EVENT DATA"}
            </Text>
          </Glass>
        </View>

        <Text style={styles.heroLabel}>EVENT OVERVIEW</Text>
        <Text style={styles.heroName} numberOfLines={2}>
          {ticket?.title || "No Event Available"}
        </Text>

        <View style={styles.heroMeta}>
          <MetaItem icon={CalendarDays} text={ticket?.date || "Event date not available"} />
          <MetaItem icon={MapPin} text={ticket?.location || "Location not available"} />
        </View>

        <View style={styles.heroDivider} />

        <Text style={styles.assignLabel}>STAFF ASSIGNMENT</Text>
        <Text style={styles.assignValue}>Awaiting event assignment</Text>
      </LinearGradient>
    </View>
  );
}

/* ================================================================== */
/* Statistik                                                           */
/* ================================================================== */

function StatsCard({
  total,
  checkedIn,
  remaining,
}: {
  total: number;
  checkedIn: number;
  remaining: number;
}) {
  const pct = total > 0 ? checkedIn / total : 0;

  const items: {
    label: string;
    detail: string;
    value: number;
    icon: LucideIcon;
    color: string;
  }[] = [
    { label: "Tickets Sold", detail: "Stored tickets", value: total, icon: Ticket, color: T.goldLight },
    { label: "Checked In", detail: "Attendees arrived", value: checkedIn, icon: Users, color: "#4ADE80" },
    { label: "Remaining", detail: "Not checked in", value: remaining, icon: Clock3, color: "#60A5FA" },
  ];

  return (
    <Glass radius={26} intensity={45} style={styles.statsCard}>
      <View style={styles.statsRow}>
        {items.map((item, i) => {
          const Icon = item.icon;

          return (
            <View
              key={item.label}
              style={[styles.statCol, i > 0 && styles.statColDivider]}
            >
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: `${item.color}1F`, borderColor: `${item.color}55` },
                ]}
              >
                <Icon size={15} color={item.color} />
              </View>

              <CountUp value={item.value} style={styles.statValue} />
              <Text style={styles.statLabel} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={styles.statDetail} numberOfLines={1}>
                {item.detail}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.attendRow}>
        <Text style={styles.attendLabel}>Attendance</Text>
        <Text style={styles.attendValue}>{Math.round(pct * 100)}%</Text>
      </View>
      <Progress value={pct} />
    </Glass>
  );
}

/* ================================================================== */
/* Section header & quick actions                                      */
/* ================================================================== */

function SectionHeader({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderText}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>

      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function QuickActions({
  onAction,
}: {
  onAction: (title: string, route: string | null) => void;
}) {
  return (
    <View style={styles.tileGrid}>
      {ACTIONS.map((item) => {
        const Icon = item.icon;

        return (
          <PressScale
            key={item.title}
            label={item.title}
            onPress={() => onAction(item.title, item.route)}
            style={styles.tileWrap}
          >
            <Glass radius={22} intensity={40} style={styles.tile}>
              <View style={styles.tileTop}>
                <View
                  style={[
                    styles.tileIcon,
                    { backgroundColor: `${item.color}22`, borderColor: `${item.color}55` },
                  ]}
                >
                  <Icon size={20} color={item.color} />
                </View>
                <ChevronRight size={16} color={T.tertiary} />
              </View>

              <View>
                <Text style={styles.tileTitle}>{item.title}</Text>
                <Text style={styles.tileDesc}>{item.description}</Text>
              </View>
            </Glass>
          </PressScale>
        );
      })}
    </View>
  );
}

/* ================================================================== */
/* Screen                                                              */
/* ================================================================== */

export default function StaffDashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [tickets, setTickets] = useState<StoredTicket[]>([]);
  const [recentActivity, setRecentActivity] = useState<ScanRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadDashboardData = async () => {
        try {
          const [storedTickets, scanHistory] = await Promise.all([
            getTickets(),
            getScanHistory(),
          ]);

          if (!isActive) return;

          setTickets(storedTickets);
          setRecentActivity(scanHistory.slice(0, 3));
        } catch (error) {
          console.error("Failed to load dashboard data:", error);
        }
      };

      loadDashboardData();

      return () => {
        isActive = false;
      };
    }, []),
  );

  const totalTickets = tickets.length;
  const checkedInTickets = tickets.filter(
    (ticket) => ticket.checkInStatus === "checked_in",
  ).length;
  const remainingTickets = totalTickets - checkedInTickets;
  const currentEvent = tickets[0];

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

  const formatActivityTime = (timestamp: string) => {
    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return timestamp;
    }

    return date.toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getActivityColor = (status: ScanRecord["status"]) => {
    switch (status) {
      case "Valid":
        return COLORS.success;
      case "Invalid":
        return COLORS.danger;
      case "Already Used":
        return COLORS.warning;
      default:
        return COLORS.textSecondary;
    }
  };

  const ambientShift = scrollY.interpolate({
    inputRange: [0, 500],
    outputRange: [0, -160],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <Animated.View
        pointerEvents="none"
        style={[styles.ambient, { transform: [{ translateY: ambientShift }] }]}
      >
        <LinearGradient
          colors={["rgba(212,175,55,0.2)", "rgba(212,175,55,0.05)", "rgba(5,5,7,0)"]}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <ScrollYContext.Provider value={scrollY}>
        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: true,
          })}
          contentContainerStyle={{
            paddingTop: insets.top + 60,
            paddingBottom: insets.bottom + 140,
          }}
        >
          <Reveal immediate style={styles.pad}>
            <LargeTitle />
          </Reveal>

          <Reveal immediate delay={120} style={[styles.pad, styles.block]}>
            <ModeBanner />
          </Reveal>

          <Reveal style={[styles.pad, styles.block]}>
            <EventHero ticket={currentEvent} />
          </Reveal>

          <Reveal style={[styles.pad, styles.block]}>
            <SectionHeader title="Event Overview" subtitle="Attendance statistics" />
            <StatsCard
              total={totalTickets}
              checkedIn={checkedInTickets}
              remaining={remainingTickets}
            />
          </Reveal>

          <Reveal style={[styles.pad, styles.block]}>
            <SectionHeader title="Quick Actions" subtitle="Staff operation tools" />
            <QuickActions onAction={handleAction} />
          </Reveal>

          <Reveal style={[styles.pad, styles.block]}>
            <SectionHeader
              title="Recent Activity"
              subtitle="Latest ticket validation"
              action="View All"
              onAction={() => router.push("/staff/scan-history")}
            />

            {recentActivity.length > 0 ? (
              <Glass radius={24} intensity={40} style={styles.activityCard}>
                {recentActivity.map((item, i) => {
                  const color = getActivityColor(item.status);

                  return (
                    <View key={item.id}>
                      <View style={styles.activityRow}>
                        <View
                          style={[
                            styles.activityIcon,
                            { backgroundColor: `${color}1F`, borderColor: `${color}55` },
                          ]}
                        >
                          <Ticket size={17} color={color} />
                        </View>

                        <View style={styles.activityInfo}>
                          <Text style={styles.activityEvent} numberOfLines={1}>
                            {item.event}
                          </Text>
                          <Text style={styles.activityCode} numberOfLines={1}>
                            {item.code}
                          </Text>
                          <Text style={styles.activityTime}>
                            {formatActivityTime(item.timestamp)}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.activityBadge,
                            { backgroundColor: `${color}1F`, borderColor: `${color}55` },
                          ]}
                        >
                          <Text style={[styles.activityStatus, { color }]}>{item.status}</Text>
                        </View>
                      </View>

                      {i < recentActivity.length - 1 ? <View style={styles.separator} /> : null}
                    </View>
                  );
                })}
              </Glass>
            ) : (
              <Glass radius={24} intensity={40} style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <History size={22} color={T.goldLight} />
                </View>
                <Text style={styles.emptyTitle}>No activity yet</Text>
                <Text style={styles.emptyDescription}>
                  Ticket scanning activity will appear here.
                </Text>
              </Glass>
            )}
          </Reveal>

          <Reveal style={styles.pad}>
            <PressScale label="Sign Out" onPress={handleLogout} style={styles.logout}>
              <LogOut size={18} color={COLORS.danger} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </PressScale>
          </Reveal>

          <Text style={styles.footer}>TICKETING STAFF PORTAL · LOCAL VALIDATION</Text>
        </Animated.ScrollView>
      </ScrollYContext.Provider>

      <NavBar scrollY={scrollY} />
    </View>
  );
}

/* ================================================================== */
/* Styles                                                              */
/* ================================================================== */

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: T.bg },
  ambient: { position: "absolute", top: -140, left: 0, right: 0, height: 520 },
  pad: { paddingHorizontal: 20 },
  block: { marginBottom: 28 },

  glass: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.glassBorder,
    borderTopColor: T.glassTop,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  /* Nav bar */
  navWrap: { position: "absolute", top: 0, left: 0, right: 0 },
  navTint: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(5,5,7,0.4)" },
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
  navBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  navTitle: {
    flex: 1,
    textAlign: "center",
    color: T.text,
    fontSize: 17,
    fontWeight: "700",
  },

  /* Large title */
  largeWrap: { marginBottom: 22 },
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 10 },
  eyebrow: { color: T.gold, fontSize: 10, fontWeight: "800", letterSpacing: 1.6 },
  largeTitle: { color: T.text, fontSize: 38, fontWeight: "800", letterSpacing: -1 },
  subtitle: { color: T.secondary, fontSize: 14, marginTop: 6 },

  /* Mode lokal */
  modeBanner: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
  },
  modeText: {
    flex: 1,
    color: T.goldLight,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },

  /* Event hero */
  heroShadow: {
    borderRadius: 26,
    shadowColor: "#000",
    shadowOpacity: 0.45,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  hero: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: T.borderGold,
    padding: 20,
    overflow: "hidden",
  },
  sheen: { position: "absolute", top: -20, bottom: -20, left: 0, width: 140 },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  heroIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: T.borderGold,
    backgroundColor: "rgba(212,175,55,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroBadge: {
    height: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
  },
  heroBadgeText: { color: T.goldLight, fontSize: 9, fontWeight: "800", letterSpacing: 0.9 },
  heroLabel: { color: T.tertiary, fontSize: 10, fontWeight: "700", letterSpacing: 1.6 },
  heroName: {
    color: T.text,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 6,
  },
  heroMeta: { marginTop: 14, gap: 10 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 8, minWidth: 0 },
  metaText: { color: T.secondary, fontSize: 13, flex: 1 },
  heroDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: T.separator,
    marginVertical: 18,
  },
  assignLabel: { color: T.tertiary, fontSize: 9, fontWeight: "800", letterSpacing: 1.2 },
  assignValue: { color: T.goldLight, fontSize: 13, fontWeight: "700", marginTop: 6 },

  /* Statistik */
  statsCard: { padding: 18 },
  statsRow: { flexDirection: "row" },
  statCol: { flex: 1, minWidth: 0, paddingHorizontal: 8 },
  statColDivider: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: T.separator,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: { color: T.text, fontSize: 24, fontWeight: "800" },
  statLabel: { color: T.secondary, fontSize: 11, fontWeight: "600", marginTop: 4 },
  statDetail: { color: T.tertiary, fontSize: 9, marginTop: 3 },
  attendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 10,
  },
  attendLabel: { color: T.secondary, fontSize: 12, fontWeight: "600" },
  attendValue: { color: T.goldLight, fontSize: 13, fontWeight: "800" },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 4, overflow: "hidden" },

  /* Section header */
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionHeaderText: { flex: 1, paddingRight: 12 },
  sectionTitle: { color: T.text, fontSize: 22, fontWeight: "700", letterSpacing: -0.3 },
  sectionSubtitle: { color: T.tertiary, fontSize: 12, marginTop: 4 },
  sectionAction: { color: T.gold, fontSize: 15, fontWeight: "600" },

  /* Quick actions */
  tileGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tileWrap: { width: TILE_W },
  tile: { minHeight: 140, padding: 16, justifyContent: "space-between" },
  tileTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  tileIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tileTitle: { color: T.text, fontSize: 15, fontWeight: "700", marginTop: 14 },
  tileDesc: { color: T.tertiary, fontSize: 11, marginTop: 4 },

  /* Activity */
  activityCard: { paddingVertical: 4, paddingHorizontal: 4 },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  activityInfo: { flex: 1, minWidth: 0 },
  activityEvent: { color: T.text, fontSize: 13, fontWeight: "700" },
  activityCode: { color: T.secondary, fontSize: 10, marginTop: 4 },
  activityTime: { color: T.tertiary, fontSize: 10, marginTop: 3 },
  activityBadge: {
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  activityStatus: { fontSize: 9, fontWeight: "800" },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 64,
    backgroundColor: T.separator,
  },
  emptyCard: { padding: 28, alignItems: "center" },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: T.borderGold,
    backgroundColor: "rgba(212,175,55,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: { color: T.text, fontSize: 15, fontWeight: "700" },
  emptyDescription: { color: T.tertiary, fontSize: 12, marginTop: 6, textAlign: "center" },

  /* Sign out */
  logout: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.3)",
    backgroundColor: "rgba(239,68,68,0.08)",
  },
  logoutText: { color: COLORS.danger, fontSize: 14, fontWeight: "700" },

  footer: {
    color: T.tertiary,
    fontSize: 9,
    textAlign: "center",
    letterSpacing: 1.4,
    marginTop: 26,
  },
});