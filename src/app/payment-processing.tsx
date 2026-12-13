
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  Check,
  CreditCard,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

const COLORS = {
  background: "#08080B",
  surface: "#121218",
  raised: "#1B1B23",
  gold: "#D4AF37",
  goldLight: "#F5D77A",
  goldSoft: "rgba(212,175,55,0.12)",
  goldLine: "rgba(212,175,55,0.3)",
  white: "#FFFFFF",
  sub: "#B9B9C2",
  muted: "#8E8E99",
  border: "rgba(255,255,255,0.08)",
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

export default function PaymentProcessingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const trackWidth = Math.round(width * 0.66);

  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    artist?: string;
    category?: string;
    ticketCategory?: string;
    date?: string;
    location?: string;
    price?: string;
    poster?: string;
    tag?: string;
    quantity?: string;
    subtotal?: string;
    serviceFee?: string;
    total?: string;
    paymentMethod?: string;
  }>();

  const [stage, setStage] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;

  const total = toAmount(params.total);
  const quantity = Math.max(1, toAmount(params.quantity) || 1);
  const ticketCategory = params.ticketCategory || "Regular";

  /* Redirect to success once the simulated processing finishes */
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
          date: params.date || "",
          location: params.location || "",
          price: params.price || "0",
          poster: params.poster || "",
          tag: params.tag || "",
          quantity: String(quantity),
          subtotal: params.subtotal || "0",
          serviceFee: params.serviceFee || "0",
          total: String(total),
          paymentMethod: params.paymentMethod || "Payment method",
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
    params.location,
    params.price,
    params.poster,
    params.tag,
    params.subtotal,
    params.serviceFee,
    params.paymentMethod,
    ticketCategory,
    quantity,
    total,
  ]);

  /* Progress bar and stage list follow the same timeline */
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
      stageTimers.forEach((timer) => clearTimeout(timer));
      animation.stop();
    };
  }, [progress]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      <View style={styles.container}>
        {/* BRAND */}
        <View style={styles.brand}>
          <LinearGradient
            colors={[COLORS.goldLight, COLORS.gold]}
            style={styles.brandIcon}
          >
            <CreditCard size={18} color={COLORS.ink} />
          </LinearGradient>
          <Text style={styles.brandName}>KLIKKPAS</Text>
        </View>

        {/* MAIN */}
        <View style={styles.main}>
          <View style={styles.ring}>
            <View style={styles.ringMiddle}>
              <LinearGradient
                colors={["#282316", "#17140D"]}
                style={styles.ringInner}
              >
                <ActivityIndicator size="large" color={COLORS.goldLight} />
              </LinearGradient>
            </View>
          </View>

          <Text style={styles.title}>Processing payment</Text>
          <Text style={styles.description}>
            Please wait while we prepare your order. Keep this page open.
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
                colors={[COLORS.gold, COLORS.goldLight]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>

          <View style={styles.stages}>
            {STAGES.map((label, index) => {
              const done = index < stage;
              const active = index === stage;

              return (
                <View key={label} style={styles.stageRow}>
                  <View
                    style={[
                      styles.stageDot,
                      active && styles.stageDotActive,
                      done && styles.stageDotDone,
                    ]}
                  >
                    {done && (
                      <Check size={11} color={COLORS.ink} strokeWidth={3} />
                    )}
                    {active && <View style={styles.stageDotCore} />}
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
                </View>
              );
            })}
          </View>
        </View>

        {/* SUMMARY */}
        <View style={styles.bottom}>
          <View style={styles.summary}>
            <View style={styles.summaryHead}>
              <Text style={styles.summaryTitle}>Payment summary</Text>

              <View style={styles.pill}>
                <View style={styles.pillDot} />
                <Text style={styles.pillText}>Processing</Text>
              </View>
            </View>

            <Text style={styles.eventTitle} numberOfLines={1}>
              {params.title || "Concert ticket"}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {params.artist || "Event"}
            </Text>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Ticket category</Text>
              <Text style={styles.rowValue} numberOfLines={1}>
                {ticketCategory}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Tickets</Text>
              <Text style={styles.rowValue}>
                {`${quantity} ${quantity > 1 ? "tickets" : "ticket"}`}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Payment method</Text>
              <Text style={styles.rowValue} numberOfLines={1}>
                {params.paymentMethod || "Selected method"}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.totalLabel}>Total payment</Text>
              <Text style={styles.totalValue}>{formatPrice(total)}</Text>
            </View>
          </View>

          <View style={styles.noteRow}>
            <ShieldCheck size={16} color={COLORS.gold} />
            <Text style={styles.noteText}>
              Your order is being processed securely.
            </Text>
          </View>

          <View style={styles.demoRow}>
            <LockKeyhole size={12} color={COLORS.muted} />
            <Text style={styles.demoText}>
              Frontend payment simulation · No real transaction
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingBottom: 16,
    justifyContent: "space-between",
  },

  /* Brand */
  brand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingTop: 14,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 2.5,
  },

  /* Main */
  main: {
    alignItems: "center",
    paddingVertical: 12,
  },
  ring: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  ringMiddle: {
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    alignItems: "center",
    justifyContent: "center",
  },
  ringInner: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(245,215,122,0.22)",
  },
  title: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.6,
    textAlign: "center",
    marginTop: 30,
  },
  description: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 10,
    paddingHorizontal: 12,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.raised,
    overflow: "hidden",
    marginTop: 26,
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },

  /* Stages */
  stages: {
    alignSelf: "stretch",
    maxWidth: 280,
    gap: 14,
    marginTop: 26,
  },
  stageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stageDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#4A4A55",
    alignItems: "center",
    justifyContent: "center",
  },
  stageDotActive: {
    borderColor: COLORS.gold,
  },
  stageDotDone: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
  },
  stageDotCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.goldLight,
  },
  stageText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  stageTextDone: {
    color: COLORS.sub,
  },
  stageTextActive: {
    color: COLORS.white,
  },

  /* Summary */
  bottom: {
    gap: 14,
  },
  summary: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  summaryHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  summaryTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: COLORS.goldSoft,
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.goldLight,
  },
  pillText: {
    color: COLORS.goldLight,
    fontSize: 12,
    fontWeight: "700",
  },
  eventTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },
  artist: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
  },
  rowLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  rowValue: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
    textAlign: "right",
  },
  totalLabel: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  totalValue: {
    color: COLORS.goldLight,
    fontSize: 18,
    fontWeight: "900",
  },

  /* Notes */
  noteRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  noteText: {
    color: COLORS.sub,
    fontSize: 12,
  },
  demoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  demoText: {
    color: COLORS.muted,
    fontSize: 11,
  },
});