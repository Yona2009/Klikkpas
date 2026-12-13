import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
  background: "#08080B",
  surface: "#121218",
  raised: "#1B1B23",
  gold: "#D4AF37",
  goldLight: "#F5D77A",
  goldSoft: "rgba(212,175,55,0.12)",
  goldLine: "rgba(212,175,55,0.32)",
  white: "#FFFFFF",
  sub: "#B9B9C2",
  muted: "#8E8E99",
  border: "rgba(255,255,255,0.08)",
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

/* ---------- Small components ---------- */

function InfoRow({ label, value, selectable = false }: { label: string; value: string; selectable?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1} selectable={selectable}>
        {value}
      </Text>
    </View>
  );
}

/* ---------- Screen ---------- */

export default function PaymentSuccessScreen() {
  const router = useRouter();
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

  const ticketCategory = params.ticketCategory || "Regular";
  const quantity = Math.min(MAX_QUANTITY, Math.max(1, toAmount(params.quantity) || 1));
  const total = toAmount(params.total);

  const [transactionId] = useState(
    () => `KP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`
  );

  const isBlocked = isSaving || saveError;

  /* Entrance animation for the success mark */
  useEffect(() => {
    Animated.spring(reveal, {
      toValue: 1,
      friction: 6,
      tension: 70,
      useNativeDriver: true,
    }).start();
  }, [reveal]);

  /* Save purchased tickets once per attempt */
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
              date: params.date || "",
              location: params.location || "",
              price: params.price || "0",
              poster: params.poster || "",
              status: "upcoming",
              purchasedAt,
              paymentMethod: params.paymentMethod || "Payment method",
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
    params.date,
    params.location,
    params.price,
    params.poster,
    params.paymentMethod,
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
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* BRAND */}
        <View style={styles.brand}>
          <LinearGradient
            colors={[COLORS.goldLight, COLORS.gold]}
            style={styles.brandIcon}
          >
            <Ticket size={17} color={COLORS.ink} />
          </LinearGradient>
          <Text style={styles.brandName}>KLIKKPAS</Text>
        </View>

        {/* SUCCESS */}
        <View style={styles.hero}>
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
              <Check size={44} color={COLORS.ink} strokeWidth={3} />
            </LinearGradient>
          </Animated.View>

          <Text style={styles.title}>Payment successful</Text>
          <Text style={styles.subtitle}>
            Your payment has been completed. Your tickets are ready.
          </Text>

          <View style={styles.confirmPill}>
            <ShieldCheck size={14} color={COLORS.goldLight} />
            <Text style={styles.confirmText}>Payment confirmed</Text>
          </View>
        </View>

        {/* AMOUNT */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Total paid</Text>
          <Text style={styles.amountValue}>{formatPrice(total)}</Text>

          <View style={styles.divider} />

          <InfoRow
            label="Payment method"
            value={params.paymentMethod || "Payment method"}
          />
          <InfoRow
            label="Ticket category"
            value={ticketCategory}
          />
          <InfoRow
            label="Tickets"
            value={`${quantity} ${quantity > 1 ? "tickets" : "ticket"}`}
          />
        </View>

        {/* EVENT */}
        <View style={styles.eventCard}>
          {params.poster ? (
            <Image source={{ uri: params.poster }} style={styles.poster} />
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
              <CalendarDays size={12} color={COLORS.gold} />
              <Text style={styles.metaText} numberOfLines={1}>
                {params.date || "Event date"}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <MapPin size={12} color={COLORS.gold} />
              <Text style={styles.metaText} numberOfLines={1}>
                {params.location || "Event location"}
              </Text>
            </View>
          </View>
        </View>

        {/* TRANSACTION */}
        <View style={styles.txCard}>
          <View style={styles.txHead}>
            <Receipt size={16} color={COLORS.gold} />
            <Text style={styles.txTitle}>Transaction details</Text>
          </View>

          <InfoRow label="Transaction ID" value={transactionId} selectable />

          <View style={styles.divider} />

          <View style={styles.txStatusRow}>
            <Text style={styles.infoLabel}>Status</Text>

            <View style={styles.paidPill}>
              <Check size={11} color={COLORS.paid} strokeWidth={3} />
              <Text style={styles.paidText}>Paid</Text>
            </View>
          </View>
        </View>

        {/* SAVE STATUS */}
        {saveError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>
              Tickets could not be saved. Please try again before leaving this
              page.
            </Text>

            <Pressable
              onPress={handleRetry}
              accessibilityRole="button"
              style={({ pressed }) => [styles.retryBtn, pressed && styles.pressed]}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.saveRow}>
            {isSaving ? (
              <ActivityIndicator size="small" color={COLORS.goldLight} />
            ) : (
              <Check size={15} color={COLORS.paid} strokeWidth={3} />
            )}

            <Text style={styles.saveText}>
              {isSaving
                ? "Saving your tickets…"
                : "Your tickets are saved to My Tickets."}
            </Text>
          </View>
        )}

        {/* ACTION */}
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
              <Text style={styles.ctaTextDisabled}>View my tickets</Text>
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

        <Text style={styles.footer}>
          Thank you for choosing KlikkPas.
          {"\n"}Enjoy your experience!
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 36,
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },

  /* Brand */
  brand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 26,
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

  /* Success */
  hero: {
    alignItems: "center",
  },
  checkRing: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    backgroundColor: "rgba(212,175,55,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  checkCore: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.7,
    textAlign: "center",
    marginTop: 24,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 8,
  },
  confirmPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    height: 30,
    paddingHorizontal: 12,
    marginTop: 16,
    borderRadius: 10,
    backgroundColor: COLORS.goldSoft,
  },
  confirmText: {
    color: COLORS.goldLight,
    fontSize: 12,
    fontWeight: "700",
  },

  /* Amount */
  amountCard: {
    marginTop: 26,
    padding: 20,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
  },
  amountLabel: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
  },
  amountValue: {
    color: COLORS.goldLight,
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.8,
    textAlign: "center",
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  infoValue: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
    textAlign: "right",
  },

  /* Event */
  eventCard: {
    flexDirection: "row",
    gap: 14,
    marginTop: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  poster: {
    width: 80,
    height: 100,
    borderRadius: 14,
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
    fontSize: 12,
    fontWeight: "700",
  },
  eventTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    color: COLORS.sub,
    fontSize: 12,
    flex: 1,
  },

  /* Transaction */
  txCard: {
    marginTop: 14,
    padding: 18,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  txHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 14,
  },
  txTitle: {
    color: COLORS.white,
    fontSize: 14,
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
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: "rgba(139,213,161,0.12)",
  },
  paidText: {
    color: COLORS.paid,
    fontSize: 12,
    fontWeight: "700",
  },

  /* Save status */
  saveRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 22,
  },
  saveText: {
    color: COLORS.sub,
    fontSize: 12,
  },
  errorCard: {
    marginTop: 22,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(220,70,70,0.08)",
    borderWidth: 1,
    borderColor: "rgba(220,70,70,0.25)",
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 18,
  },
  retryBtn: {
    alignSelf: "flex-start",
    height: 32,
    justifyContent: "center",
    paddingHorizontal: 14,
    marginTop: 12,
    borderRadius: 10,
    backgroundColor: "rgba(220,70,70,0.15)",
  },
  retryText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: "800",
  },

  /* CTA */
  cta: {
    height: 54,
    marginTop: 22,
    borderRadius: 16,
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
    fontSize: 15,
    fontWeight: "800",
  },
  ctaDisabled: {
    backgroundColor: COLORS.raised,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ctaTextDisabled: {
    color: COLORS.muted,
    fontSize: 15,
    fontWeight: "700",
  },
  footer: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 22,
  },
});