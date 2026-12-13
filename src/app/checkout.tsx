
import type { ReactNode } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CreditCard,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Ticket,
  type LucideIcon,
} from "lucide-react-native";

const COLORS = {
  background: "#080808",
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
};

const PAD = 22;
const DEFAULT_SERVICE_FEE = 5000;
const STEPS = ["Tickets", "Review", "Payment"];
const CURRENT_STEP = 1;

const toAmount = (value?: string) => {
  const number = Number((value ?? "").replace(/[^\d]/g, ""));
  return Number.isFinite(number) && number >= 0 ? number : 0;
};

const formatPrice = (value: number) =>
  `Rp${Math.max(0, value).toLocaleString("id-ID")}`;

/* ---------- Small components ---------- */

function StepIndicator() {
  return (
    <View style={styles.steps}>
      {STEPS.map((label, index) => {
        const done = index < CURRENT_STEP;
        const active = index === CURRENT_STEP;

        return (
          <View key={label} style={styles.step}>
            <View
              style={[
                styles.stepBar,
                (done || active) && styles.stepBarOn,
              ]}
            />
            <Text
              style={[
                styles.stepLabel,
                done && styles.stepLabelDone,
                active && styles.stepLabelActive,
              ]}
            >
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function MetaRow({
  icon: Icon,
  text,
  lines = 1,
}: {
  icon: LucideIcon;
  text: string;
  lines?: number;
}) {
  return (
    <View style={styles.metaRow}>
      <Icon size={13} color={COLORS.gold} />
      <Text style={styles.metaText} numberOfLines={lines}>
        {text}
      </Text>
    </View>
  );
}

function SummaryRow({
  label,
  value,
  total = false,
}: {
  label: string;
  value: string;
  total?: boolean;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={total ? styles.totalLabel : styles.summaryLabel}>
        {label}
      </Text>
      <Text style={total ? styles.totalValue : styles.summaryValue}>
        {value}
      </Text>
    </View>
  );
}

/* ---------- Screen ---------- */

export default function CheckoutScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    id: string;
    title: string;
    artist: string;
    category: string;
    ticketCategory: string;
    date: string;
    location: string;
    price: string;
    poster: string;
    tag: string;
    quantity: string;
    subtotal: string;
    serviceFee: string;
    total: string;
  }>();

  const title = params.title || "Untitled event";
  const artist = params.artist || "Unknown artist";
  const date = params.date || "Date to be announced";
  const location = params.location || "Location to be announced";
  const poster = params.poster || "";

  const ticketCategory = params.ticketCategory || "Regular";

  const price = toAmount(params.price);
  const quantity = Math.max(1, toAmount(params.quantity) || 1);

  const subtotal =
    params.subtotal !== undefined
      ? toAmount(params.subtotal)
      : price * quantity;

  const serviceFee =
    params.serviceFee !== undefined
      ? toAmount(params.serviceFee)
      : DEFAULT_SERVICE_FEE;

  const total =
    params.total !== undefined
      ? toAmount(params.total)
      : subtotal + serviceFee;

  const handleContinue = () => {
    router.push({
      pathname: "/payment-method",
      params: {
        id: params.id || "unknown",
        title,
        artist,
        category: params.category || "",
        ticketCategory,
        date,
        location,
        price: String(price),
        poster,
        tag: params.tag || "",
        quantity: String(quantity),
        subtotal: String(subtotal),
        serviceFee: String(serviceFee),
        total: String(total),
      },
    });
  };

  return (
    <>
      <StatusBar style="light" />

      <SafeAreaView
        style={styles.safe}
        edges={["top", "bottom"]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              styles.iconBtn,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={20} color={COLORS.white} />
          </Pressable>

          <Text style={styles.headerTitle}>Checkout</Text>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <StepIndicator />

          <Text style={styles.pageTitle}>Review your order</Text>
          <Text style={styles.pageSubtitle}>
            Make sure everything is correct before continuing.
          </Text>

          {/* EVENT */}
          <View style={styles.section}>
            <Section title="Event details">
              <View style={styles.eventCard}>
                {poster ? (
                  <Image source={{ uri: poster }} style={styles.poster} />
                ) : (
                  <View style={[styles.poster, styles.posterFallback]}>
                    <Ticket size={26} color={COLORS.gold} />
                  </View>
                )}

                <View style={styles.eventInfo}>
                  <Text style={styles.artist} numberOfLines={1}>
                    {artist}
                  </Text>

                  <Text style={styles.eventTitle} numberOfLines={2}>
                    {title}
                  </Text>

                  <MetaRow icon={CalendarDays} text={date} />
                  <MetaRow icon={MapPin} text={location} lines={2} />
                </View>
              </View>
            </Section>
          </View>

          {/* TICKETS */}
          <View style={styles.section}>
            <Section title="Tickets">
              <View style={styles.ticketCard}>
                <View style={styles.ticketIcon}>
                  <Ticket size={20} color={COLORS.gold} />
                </View>

                <View style={styles.ticketInfo}>
                  <Text style={styles.ticketName}>
                    {ticketCategory}
                  </Text>

                  <Text style={styles.ticketDesc}>
                    {formatPrice(price)} per ticket
                  </Text>

                  <View style={styles.qtyPill}>
                    <Text style={styles.qtyText}>
                      {`${quantity} ${
                        quantity > 1 ? "tickets" : "ticket"
                      }`}
                    </Text>
                  </View>
                </View>

                <Text style={styles.ticketTotal}>
                  {formatPrice(price * quantity)}
                </Text>
              </View>
            </Section>
          </View>

          {/* PAYMENT SUMMARY */}
          <View style={styles.section}>
            <Section title="Payment summary">
              <View style={styles.summary}>
                <SummaryRow
                  label={`Ticket price × ${quantity}`}
                  value={formatPrice(subtotal)}
                />

                <SummaryRow
                  label="Service fee"
                  value={formatPrice(serviceFee)}
                />

                <View style={styles.summaryDivider} />

                <SummaryRow
                  label="Total payment"
                  value={formatPrice(total)}
                  total
                />
              </View>
            </Section>
          </View>

          {/* PAYMENT METHOD */}
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <CreditCard size={19} color={COLORS.gold} />
            </View>

            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Payment method</Text>
              <Text style={styles.infoDesc}>
                You can choose your preferred payment method on the next step.
              </Text>
            </View>
          </View>

          {/* SECURITY */}
          <View style={styles.notice}>
            <View style={styles.noticeIcon}>
              <ShieldCheck size={18} color={COLORS.gold} />
            </View>

            <View style={styles.noticeText}>
              <Text style={styles.noticeTitle}>Secure checkout</Text>
              <Text style={styles.noticeDesc}>
                Review your order carefully. Your tickets will be added to My
                Tickets after the simulated payment process is completed.
              </Text>
            </View>
          </View>

          <View style={styles.secureRow}>
            <LockKeyhole size={12} color={COLORS.muted} />
            <Text style={styles.secureText}>
              Secure booking experience
            </Text>
          </View>
        </ScrollView>

        {/* PURCHASE BAR */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>Total payment</Text>
            <Text style={styles.bottomPrice}>
              {formatPrice(total)}
            </Text>
          </View>

          <Pressable
            onPress={handleContinue}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.continueBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.continueText}>Continue</Text>
            <ArrowRight size={18} color={COLORS.ink} />
          </Pressable>
        </View>
      </SafeAreaView>
    </>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.97 }],
  },

  /* Header */
  header: {
    height: 64,
    paddingHorizontal: PAD,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
  },
  headerSpacer: {
    width: 42,
  },

  /* Page */
  scroll: {
    paddingHorizontal: PAD,
    paddingTop: 16,
    paddingBottom: 150,
  },
  steps: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  step: {
    flex: 1,
    gap: 9,
  },
  stepBar: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  stepBarOn: {
    backgroundColor: COLORS.gold,
  },
  stepLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  stepLabelDone: {
    color: COLORS.sub,
  },
  stepLabelActive: {
    color: COLORS.gold,
  },
  pageTitle: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginTop: 22,
  },
  pageSubtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  section: {
    marginTop: 26,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 14,
  },

  /* Event */
  eventCard: {
    flexDirection: "row",
    gap: 14,
    padding: 14,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  poster: {
    width: 88,
    height: 110,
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
  eventInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 6,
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

  /* Tickets */
  ticketCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ticketIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  ticketInfo: {
    flex: 1,
  },
  ticketName: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },
  ticketDesc: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },
  qtyPill: {
    alignSelf: "flex-start",
    height: 24,
    justifyContent: "center",
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: COLORS.goldSoft,
    marginTop: 8,
  },
  qtyText: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: "700",
  },
  ticketTotal: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },

  /* Summary */
  summary: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  summaryLabel: {
    color: COLORS.sub,
    fontSize: 13,
    flex: 1,
  },
  summaryValue: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  totalLabel: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
  },
  totalValue: {
    color: COLORS.goldLight,
    fontSize: 18,
    fontWeight: "900",
  },

  /* Info & notice */
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    marginTop: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  infoDesc: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(212,175,55,0.06)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.15)",
  },
  noticeIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeText: {
    flex: 1,
  },
  noticeTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  noticeDesc: {
    color: COLORS.sub,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  secureRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 22,
  },
  secureText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  /* Purchase bar */
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PAD,
    paddingTop: 14,
    paddingBottom: 28,
    backgroundColor: "rgba(12,12,17,0.98)",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  bottomPrice: {
    color: COLORS.goldLight,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 2,
  },
  continueBtn: {
    height: 52,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: COLORS.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  continueText: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: "800",
  },
});