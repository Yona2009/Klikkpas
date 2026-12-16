
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  CalendarDays,
  Check,
  CreditCard,
  LockKeyhole,
  MapPin,
  ShieldCheck,
} from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

const COLORS = {
  background: "#050507",
  surface: "#101013",
  raised: "#18181E",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  goldDark: "#B89143",
  goldSoft: "rgba(214,180,106,0.12)",
  goldLine: "rgba(214,180,106,0.2)",
  white: "#F5F1E8",
  sub: "#96939A",
  muted: "#66636B",
  border: "rgba(255,255,255,0.075)",
  ink: "#15110A",
};

const REDIRECT_DELAY = 2800;

const STAGES = [
  "Verifying your order",
  "Confirming payment",
  "Issuing your tickets",
];

const STAGE_INTERVAL = REDIRECT_DELAY / STAGES.length;

const toAmount = (value?: string) => {
  const number = Number((value ?? "").replace(/[^\d]/g, ""));
  return Number.isFinite(number) && number > 0 ? number : 0;
};

const formatPrice = (value: number) =>
  `Rp${Math.max(0, value).toLocaleString("id-ID")}`;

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
                outputRange: [12, 0],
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
}: {
  children: ReactNode;
  style?: object;
}) {
  return (
    <View style={[styles.glassCard, style]}>
      <BlurView intensity={20} tint="dark" style={styles.glassBlur}>
        <LinearGradient
          colors={[
            "rgba(255,255,255,0.055)",
            "rgba(255,255,255,0.015)",
          ]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.glassContent}>{children}</View>
      </BlurView>
    </View>
  );
}

export default function PaymentProcessingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const trackWidth = Math.min(Math.round(width * 0.72), 300);

  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    artist?: string;
    category?: string;
    ticketCategory?: string;
    date?: string;
    dateStart?: string;
    dateEnd?: string;
    venueId?: string;
    venueName?: string;
    location?: string;
    price?: string;
    poster?: string;
    tag?: string;
    quantity?: string;
    subtotal?: string;
    serviceFee?: string;
    total?: string;
    paymentMethod?: string;
    paymentMethodId?: string;
  }>();

  const [stage, setStage] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;

  const total = toAmount(params.total);
  const quantity = Math.max(1, toAmount(params.quantity) || 1);

  const ticketCategory = params.ticketCategory || "Regular";

  const eventDate =
    params.date ||
    (params.dateStart && params.dateEnd
      ? `${params.dateStart} – ${params.dateEnd}`
      : "Date to be announced");

  const venueName =
    params.venueName ||
    params.location ||
    "Venue to be announced";

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace({
        pathname: "/payment-success" as any,
        params: {
          id: params.id || "unknown",
          title: params.title || "Concert",
          artist: params.artist || "",
          category: params.category || "",
          ticketCategory,

          date: eventDate,
          dateStart: params.dateStart || "",
          dateEnd: params.dateEnd || "",

          venueId: params.venueId || "",
          venueName: params.venueName || "",
          location: params.location || "",

          price: params.price || "0",
          poster: params.poster || "",
          tag: params.tag || "",

          quantity: String(quantity),
          subtotal: params.subtotal || "0",
          serviceFee: params.serviceFee || "0",
          total: String(total),

          paymentMethod: params.paymentMethod || "Payment method",
          paymentMethodId: params.paymentMethodId || "",
        },
      });
    }, REDIRECT_DELAY);

    return () => clearTimeout(timer);
  }, [
    router,
    params.id,
    params.title,
    params.artist,
    params.category,
    params.date,
    params.dateStart,
    params.dateEnd,
    params.venueId,
    params.venueName,
    params.location,
    params.price,
    params.poster,
    params.tag,
    params.subtotal,
    params.serviceFee,
    params.paymentMethod,
    params.paymentMethodId,
    ticketCategory,
    eventDate,
    quantity,
    total,
  ]);

  useEffect(() => {
    const stageTimers = [1, 2].map((step) =>
      setTimeout(() => setStage(step), STAGE_INTERVAL * step)
    );

    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: REDIRECT_DELAY,
      easing: Easing.linear,
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      stageTimers.forEach(clearTimeout);
      animation.stop();
    };
  }, [progress]);

  return (
    <View style={styles.safe}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Reveal delay={50} style={styles.header}>
          <View style={styles.headerIcon}>
            <CreditCard size={19} color={COLORS.goldLight} />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.headerEyebrow}>KLIKKPAS CHECKOUT</Text>
            <Text style={styles.headerTitle}>Payment processing</Text>
          </View>
        </Reveal>

        <View style={styles.main}>
          <Reveal delay={120} style={styles.hero}>
            <View style={styles.outerRing}>
              <View style={styles.middleRing}>
                <LinearGradient
                  colors={["#292316", "#15130F"]}
                  style={styles.innerCircle}
                >
                  <ActivityIndicator
                    size="large"
                    color={COLORS.goldLight}
                  />
                </LinearGradient>
              </View>
            </View>

            <Text style={styles.title}>Processing your payment</Text>

            <Text style={styles.description}>
              Please wait while we verify your order and prepare your
              tickets. Keep this page open.
            </Text>

            <View style={[styles.progressTrack, { width: trackWidth }]}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: trackWidth,
                    transform: [
                      {
                        translateX: progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-trackWidth, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={[COLORS.goldDark, COLORS.goldLight]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </View>
          </Reveal>

          <Reveal delay={220} style={styles.stagesWrapper}>
            <GlassCard style={styles.stagesCard}>
              {STAGES.map((label, index) => {
                const done = index < stage;
                const active = index === stage;

                return (
                  <View key={label} style={styles.stageRow}>
                    <View
                      style={[
                        styles.stageIcon,
                        active && styles.stageIconActive,
                        done && styles.stageIconDone,
                      ]}
                    >
                      {done ? (
                        <Check
                          size={12}
                          color={COLORS.ink}
                          strokeWidth={3}
                        />
                      ) : active ? (
                        <View style={styles.stageDotCore} />
                      ) : null}
                    </View>

                    <Text
                      style={[
                        styles.stageText,
                        done && styles.stageTextDone,
                        active && styles.stageTextActive,
                      ]}
                    >
                      {label}
                    </Text>

                    {active && (
                      <View style={styles.activeIndicator}>
                        <ActivityIndicator
                          size="small"
                          color={COLORS.gold}
                        />
                      </View>
                    )}

                    {done && (
                      <Text style={styles.completedText}>Completed</Text>
                    )}
                  </View>
                );
              })}
            </GlassCard>
          </Reveal>
        </View>

        <Reveal delay={300} style={styles.bottom}>
          <GlassCard style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View>
                <Text style={styles.summaryEyebrow}>ORDER DETAILS</Text>
                <Text style={styles.summaryTitle}>Payment summary</Text>
              </View>

              <View style={styles.statusIndicator}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Processing</Text>
              </View>
            </View>

            <View style={styles.eventBlock}>
              <Text style={styles.eventTitle} numberOfLines={1}>
                {params.title || "Concert ticket"}
              </Text>

              <Text style={styles.artist} numberOfLines={1}>
                {params.artist || "Event"}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <View style={styles.detailLabel}>
                <CalendarDays size={14} color={COLORS.muted} />
                <Text style={styles.rowLabel}>Event date</Text>
              </View>

              <Text style={styles.rowValue} numberOfLines={2}>
                {eventDate}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailLabel}>
                <MapPin size={14} color={COLORS.muted} />
                <Text style={styles.rowLabel}>Venue</Text>
              </View>

              <Text style={styles.rowValue} numberOfLines={1}>
                {venueName}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.rowLabel}>Ticket category</Text>
              <Text style={styles.rowValue}>{ticketCategory}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.rowLabel}>Quantity</Text>
              <Text style={styles.rowValue}>
                {quantity} {quantity > 1 ? "tickets" : "ticket"}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.rowLabel}>Payment method</Text>
              <Text style={styles.rowValue} numberOfLines={1}>
                {params.paymentMethod || "Selected method"}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total payment</Text>
              <Text style={styles.totalValue}>
                {formatPrice(total)}
              </Text>
            </View>
          </GlassCard>

          <View style={styles.securityNote}>
            <ShieldCheck size={16} color={COLORS.gold} />
            <Text style={styles.securityText}>
              Your order is being processed securely.
            </Text>
          </View>

          <View style={styles.demoNote}>
            <LockKeyhole size={12} color={COLORS.muted} />
            <Text style={styles.demoText}>
              Frontend payment simulation · No real transaction
            </Text>
          </View>
        </Reveal>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 22,
    gap: 18,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  headerEyebrow: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 3,
  },

  main: {
    alignItems: "center",
    justifyContent: "center",
  },
  hero: {
    alignItems: "center",
    width: "100%",
  },
  outerRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: "rgba(214,180,106,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },
  middleRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    alignItems: "center",
    justifyContent: "center",
  },
  innerCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 1,
    borderColor: "rgba(242,217,154,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.7,
    textAlign: "center",
    marginTop: 20,
  },
  description: {
    color: COLORS.sub,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
    maxWidth: 310,
  },
  progressTrack: {
    height: 4,
    borderRadius: 4,
    backgroundColor: COLORS.raised,
    overflow: "hidden",
    marginTop: 20,
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 4,
    overflow: "hidden",
  },

  stagesWrapper: {
    width: "100%",
    marginTop: 18,
  },
  glassCard: {
    borderRadius: 21,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  glassBlur: {
    flex: 1,
  },
  glassContent: {
    padding: 15,
  },
  stagesCard: {
    width: "100%",
  },
  stageRow: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stageIcon: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#45434B",
    alignItems: "center",
    justifyContent: "center",
  },
  stageIconActive: {
    borderColor: COLORS.gold,
  },
  stageIconDone: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
  },
  stageDotCore: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.goldLight,
  },
  stageText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  stageTextDone: {
    color: COLORS.sub,
  },
  stageTextActive: {
    color: COLORS.white,
    fontWeight: "800",
  },
  activeIndicator: {
    marginLeft: "auto",
  },
  completedText: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: "700",
  },

  bottom: {
    gap: 10,
  },
  summaryCard: {
    width: "100%",
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryEyebrow: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  summaryTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 4,
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.goldLight,
  },
  statusText: {
    color: COLORS.goldLight,
    fontSize: 10,
    fontWeight: "700",
  },
  eventBlock: {
    marginTop: 14,
  },
  eventTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },
  artist: {
    color: COLORS.sub,
    fontSize: 12,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 8,
  },
  detailLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  rowLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },
  rowValue: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "right",
    flexShrink: 1,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalLabel: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  totalValue: {
    color: COLORS.goldLight,
    fontSize: 18,
    fontWeight: "900",
  },

  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  securityText: {
    color: COLORS.sub,
    fontSize: 11,
  },
  demoNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  demoText: {
    color: COLORS.muted,
    fontSize: 10,
  },
});