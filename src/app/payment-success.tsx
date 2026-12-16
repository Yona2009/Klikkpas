
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  ArrowRight,
  CalendarDays,
  Check,
  MapPin,
  Receipt,
  ShieldCheck,
  Ticket,
} from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { saveTickets, type StoredTicket } from "../utils/ticketStorage";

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
  paid: "#8BD5A1",
  danger: "#F0A0A0",
};

const MAX_QUANTITY = 6;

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
      duration: 500,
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

function InfoRow({
  label,
  value,
  selectable = false,
}: {
  label: string;
  value: string;
  selectable?: boolean;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text
        style={styles.infoValue}
        numberOfLines={1}
        selectable={selectable}
      >
        {value}
      </Text>
    </View>
  );
}

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const hasSaved = useRef(false);
  const reveal = useRef(new Animated.Value(0)).current;

  const [isSaving, setIsSaving] = useState(true);
  const [saveError, setSaveError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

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

  const ticketCategory = params.ticketCategory || "Regular";

  const quantity = Math.min(
    MAX_QUANTITY,
    Math.max(1, toAmount(params.quantity) || 1)
  );

  const total = toAmount(params.total);

  const eventDate =
    params.date ||
    (params.dateStart && params.dateEnd
      ? `${params.dateStart} – ${params.dateEnd}`
      : "Event date to be announced");

  const eventVenue =
    params.venueName ||
    params.location ||
    "Event location to be announced";

  const paymentMethod = params.paymentMethod || "Payment method";

  const [transactionId] = useState(
    () => `KP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`
  );

  const isBlocked = isSaving || saveError;

  useEffect(() => {
    Animated.spring(reveal, {
      toValue: 1,
      friction: 6,
      tension: 70,
      useNativeDriver: true,
    }).start();
  }, [reveal]);

  useEffect(() => {
    if (hasSaved.current) return;

    hasSaved.current = true;

    const purchaseTickets = async () => {
      try {
        setIsSaving(true);
        setSaveError(false);

        const purchasedAt = new Date().toISOString();

        const ticketsToSave: StoredTicket[] = Array.from(
          { length: quantity },
          (_, index) => {
            const ticketId = `${transactionId}-T${index + 1}`;

            return {
              id: ticketId,
              eventId: params.id || "unknown",
              orderId: transactionId,
              title: params.title || "Concert",
              artist: params.artist || "",
              category: params.category || "",
              ticketCategory,
              date: eventDate,
              location: eventVenue,
              price: params.price || "0",
              poster: params.poster || "",
              status: "upcoming",
              purchasedAt,
              paymentMethod,
              qrCode: `KLIKKPAS|${transactionId}|${ticketId}`,
            };
          }
        );

        await saveTickets(ticketsToSave);

        setIsSaving(false);
      } catch (error) {
        console.error("Failed to save purchased tickets:", error);

        setSaveError(true);
        setIsSaving(false);
      }
    };

    void purchaseTickets();
  }, [
    quantity,
    transactionId,
    params.id,
    params.title,
    params.artist,
    params.category,
    params.price,
    params.poster,
    ticketCategory,
    eventDate,
    eventVenue,
    paymentMethod,
    retryCount,
  ]);

  const handleRetry = () => {
    hasSaved.current = false;
    setSaveError(false);
    setIsSaving(true);
    setRetryCount((previous) => previous + 1);
  };

  const handleViewTickets = () => {
    router.replace("/(tabs)/tickets");
  };

  return (
    <View style={styles.safe}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 18),
          },
        ]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <Reveal delay={50} style={styles.hero}>
          <Animated.View
            style={[
              styles.checkRing,
              {
                opacity: reveal,
                transform: [
                  {
                    scale: reveal.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.6, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={[COLORS.goldLight, COLORS.gold]}
              style={styles.checkCore}
            >
              <Check size={42} color={COLORS.ink} strokeWidth={3} />
            </LinearGradient>
          </Animated.View>

          <Text style={styles.title}>Order successful</Text>

          <Text style={styles.subtitle}>
            Your demo order has been completed. Your tickets are ready.
          </Text>

          <View style={styles.confirmPill}>
            <ShieldCheck size={14} color={COLORS.goldLight} />
            <Text style={styles.confirmText}>Order confirmed</Text>
          </View>
        </Reveal>

        <Reveal delay={120}>
          <GlassCard style={styles.amountCard}>
            <Text style={styles.amountLabel}>TOTAL ORDER</Text>

            <Text style={styles.amountValue}>
              {formatPrice(total)}
            </Text>

            <View style={styles.divider} />

            <InfoRow label="Payment method" value={paymentMethod} />
            <InfoRow label="Ticket category" value={ticketCategory} />
            <InfoRow
              label="Tickets"
              value={`${quantity} ${quantity > 1 ? "tickets" : "ticket"}`}
            />
          </GlassCard>
        </Reveal>

        <Reveal delay={190}>
          <GlassCard style={styles.eventCard}>
            <View style={styles.eventContent}>
              {params.poster ? (
                <Image
                  source={{ uri: params.poster }}
                  style={styles.poster}
                />
              ) : (
                <View style={[styles.poster, styles.posterFallback]}>
                  <Ticket size={22} color={COLORS.gold} />
                </View>
              )}

              <View style={styles.eventText}>
                <Text style={styles.artist} numberOfLines={1}>
                  {params.artist || "Artist"}
                </Text>

                <Text style={styles.eventTitle} numberOfLines={2}>
                  {params.title || "Concert ticket"}
                </Text>

                <View style={styles.metaRow}>
                  <CalendarDays size={13} color={COLORS.gold} />
                  <Text style={styles.metaText} numberOfLines={2}>
                    {eventDate}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <MapPin size={13} color={COLORS.gold} />
                  <Text style={styles.metaText} numberOfLines={2}>
                    {eventVenue}
                  </Text>
                </View>
              </View>
            </View>
          </GlassCard>
        </Reveal>

        <Reveal delay={250}>
          <GlassCard style={styles.txCard}>
            <View style={styles.txHead}>
              <Receipt size={16} color={COLORS.gold} />
              <Text style={styles.txTitle}>Transaction details</Text>
            </View>

            <InfoRow
              label="Transaction ID"
              value={transactionId}
              selectable
            />

            <View style={styles.divider} />

            <View style={styles.txStatusRow}>
              <Text style={styles.infoLabel}>Status</Text>

              <View style={styles.paidPill}>
                <Check size={11} color={COLORS.paid} strokeWidth={3} />
                <Text style={styles.paidText}>Demo completed</Text>
              </View>
            </View>
          </GlassCard>
        </Reveal>

        <Reveal delay={300}>
          {saveError ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>
                Tickets could not be saved. Please try again before leaving
                this page.
              </Text>

              <Pressable
                onPress={handleRetry}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.retryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.saveRow}>
              {isSaving ? (
                <ActivityIndicator
                  size="small"
                  color={COLORS.goldLight}
                />
              ) : (
                <Check
                  size={15}
                  color={COLORS.paid}
                  strokeWidth={3}
                />
              )}

              <Text style={styles.saveText}>
                {isSaving
                  ? "Saving your tickets…"
                  : "Your tickets are saved to My Tickets."}
              </Text>
            </View>
          )}
        </Reveal>

        <Reveal delay={350}>
          <Pressable
            onPress={handleViewTickets}
            disabled={isBlocked}
            accessibilityRole="button"
            accessibilityState={{ disabled: isBlocked }}
            style={({ pressed }) => [
              styles.cta,
              isBlocked && styles.ctaDisabled,
              pressed && !isBlocked && styles.pressed,
            ]}
          >
            {isBlocked ? (
              <View style={styles.ctaInner}>
                <Text style={styles.ctaTextDisabled}>
                  View my tickets
                </Text>
              </View>
            ) : (
              <LinearGradient
                colors={[COLORS.goldLight, COLORS.gold]}
                style={styles.ctaInner}
              >
                <Text style={styles.ctaText}>View my tickets</Text>
                <ArrowRight size={18} color={COLORS.ink} />
              </LinearGradient>
            )}
          </Pressable>
        </Reveal>

        <Text style={styles.footer}>
          Thank you for choosing KlikkPas.
          {"\n"}Enjoy your experience!
        </Text>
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
    gap: 14,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },

  hero: {
    alignItems: "center",
    marginBottom: 2,
  },
  checkRing: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    backgroundColor: "rgba(214,180,106,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  checkCore: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -0.7,
    textAlign: "center",
    marginTop: 18,
  },
  subtitle: {
    color: COLORS.sub,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
    maxWidth: 310,
  },
  confirmPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    height: 29,
    paddingHorizontal: 12,
    marginTop: 13,
    borderRadius: 10,
    backgroundColor: COLORS.goldSoft,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
  },
  confirmText: {
    color: COLORS.goldLight,
    fontSize: 11,
    fontWeight: "700",
  },

  glassCard: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  glassBlur: {
    flex: 1,
  },
  glassContent: {
    padding: 16,
  },
  amountCard: {
    borderColor: COLORS.goldLine,
  },
  amountLabel: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.6,
    textAlign: "center",
  },
  amountValue: {
    color: COLORS.goldLight,
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: -0.8,
    textAlign: "center",
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 9,
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },
  infoValue: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
    flexShrink: 1,
    textAlign: "right",
  },

  eventCard: {
    width: "100%",
  },
  eventContent: {
    flexDirection: "row",
    gap: 13,
  },
  poster: {
    width: 76,
    height: 96,
    borderRadius: 13,
    backgroundColor: COLORS.raised,
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    backgroundColor: COLORS.goldSoft,
  },
  eventText: {
    flex: 1,
    justifyContent: "center",
    gap: 5,
  },
  artist: {
    color: COLORS.goldLight,
    fontSize: 11,
    fontWeight: "700",
  },
  eventTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    color: COLORS.sub,
    fontSize: 11,
    flex: 1,
  },

  txCard: {
    width: "100%",
  },
  txHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 13,
  },
  txTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  txStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  paidPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 25,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: "rgba(139,213,161,0.12)",
  },
  paidText: {
    color: COLORS.paid,
    fontSize: 11,
    fontWeight: "700",
  },

  saveRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingVertical: 3,
  },
  saveText: {
    color: COLORS.sub,
    fontSize: 11,
  },
  errorCard: {
    padding: 15,
    borderRadius: 16,
    backgroundColor: "rgba(220,70,70,0.08)",
    borderWidth: 1,
    borderColor: "rgba(220,70,70,0.25)",
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 11,
    lineHeight: 17,
  },
  retryBtn: {
    alignSelf: "flex-start",
    height: 32,
    justifyContent: "center",
    paddingHorizontal: 14,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: "rgba(220,70,70,0.15)",
  },
  retryText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: "800",
  },

  cta: {
    height: 52,
    borderRadius: 15,
    overflow: "hidden",
  },
  ctaInner: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  ctaText: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: "800",
  },
  ctaDisabled: {
    backgroundColor: COLORS.raised,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ctaTextDisabled: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "700",
  },
  footer: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 1,
  },
});
