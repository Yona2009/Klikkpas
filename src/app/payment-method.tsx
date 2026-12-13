
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";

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
};

const PAD = 22;
const DEFAULT_SERVICE_FEE = 5000;
const STEPS = ["Tickets", "Review", "Payment"];
const CURRENT_STEP = 2;

type PaymentType = "ewallet" | "qris" | "bank" | "card";

type PaymentMethod = {
  id: string;
  name: string;
  description: string;
  type: PaymentType;
  initials: string;
};

const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "gopay", name: "GoPay", description: "Pay using GoPay", type: "ewallet", initials: "G" },
  { id: "dana", name: "DANA", description: "Pay using DANA", type: "ewallet", initials: "D" },
  { id: "ovo", name: "OVO", description: "Pay using OVO", type: "ewallet", initials: "O" },
  { id: "shopeepay", name: "ShopeePay", description: "Pay using ShopeePay", type: "ewallet", initials: "S" },
  { id: "qris", name: "QRIS", description: "Scan QR code to pay", type: "qris", initials: "QR" },
  { id: "bca", name: "BCA Virtual Account", description: "Transfer through BCA", type: "bank", initials: "BCA" },
  { id: "bni", name: "BNI Virtual Account", description: "Transfer through BNI", type: "bank", initials: "BNI" },
  { id: "bri", name: "BRI Virtual Account", description: "Transfer through BRI", type: "bank", initials: "BRI" },
  { id: "mandiri", name: "Mandiri Virtual Account", description: "Transfer through Mandiri", type: "bank", initials: "MDR" },
  { id: "card", name: "Credit / Debit Card", description: "Visa, Mastercard and others", type: "card", initials: "CARD" },
];

const GROUPS: { type: PaymentType; title: string; icon: LucideIcon }[] = [
  { type: "ewallet", title: "E-wallet", icon: Smartphone },
  { type: "qris", title: "QR payment", icon: QrCode },
  { type: "bank", title: "Virtual account", icon: Building2 },
  { type: "card", title: "Card payment", icon: CreditCard },
];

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

function MethodRow({
  method,
  selected,
  onSelect,
}: {
  method: PaymentMethod;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityLabel={method.name}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.method,
        selected && styles.methodSelected,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.methodTile,
          selected && styles.methodTileSelected,
        ]}
      >
        <Text
          style={[
            styles.methodInitials,
            selected && styles.methodInitialsSelected,
          ]}
        >
          {method.initials}
        </Text>
      </View>

      <View style={styles.methodText}>
        <Text style={styles.methodName}>{method.name}</Text>
        <Text style={styles.methodDesc}>{method.description}</Text>
      </View>

      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && (
          <Check size={13} color={COLORS.ink} strokeWidth={3} />
        )}
      </View>
    </Pressable>
  );
}

/* ---------- Screen ---------- */

export default function PaymentMethodScreen() {
  const router = useRouter();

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
  }>();

  const [selectedMethod, setSelectedMethod] = useState("");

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
    if (!selectedMethod) return;

    const selected = PAYMENT_METHODS.find(
      (method) => method.id === selectedMethod
    );

    router.push({
      pathname: "/payment-processing",
      params: {
        id: params.id || "unknown",
        title: params.title || "Concert",
        artist: params.artist || "",
        category: params.category || "",
        ticketCategory,
        date: params.date || "",
        location: params.location || "",
        price: String(price),
        poster: params.poster || "",
        tag: params.tag || "",
        quantity: String(quantity),
        subtotal: String(subtotal),
        serviceFee: String(serviceFee),
        total: String(total),
        paymentMethod: selected?.name || "Payment method",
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

  <Text style={styles.headerTitle}>Payment method</Text>

  <View style={styles.headerSpacer} />
</View>


        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <StepIndicator />

          {/* TOTAL */}
          <LinearGradient
            colors={["#2A2317", "#16140E", "#101015"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.totalCard}
          >
            <View style={styles.totalTop}>
              <View>
                <Text style={styles.totalLabel}>Total payment</Text>
                <Text style={styles.totalAmount}>
                  {formatPrice(total)}
                </Text>
              </View>

              <View style={styles.totalIcon}>
                <Wallet size={21} color={COLORS.goldLight} />
              </View>
            </View>

            <View style={styles.totalDivider} />

            <View style={styles.totalFooter}>
              <View style={styles.totalFooterText}>
                <Text style={styles.totalEvent} numberOfLines={1}>
                  {params.title || "Concert ticket"}
                </Text>

                <Text style={styles.totalQty}>
                  {ticketCategory} · {quantity}{" "}
                  {quantity > 1 ? "tickets" : "ticket"}
                </Text>
              </View>

              <View style={styles.awaitingPill}>
                <View style={styles.awaitingDot} />
                <Text style={styles.awaitingText}>
                  Awaiting payment
                </Text>
              </View>
            </View>
          </LinearGradient>

          {/* METHODS */}
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>
              Select payment method
            </Text>
            <Text style={styles.sectionSubtitle}>
              Choose one to continue
            </Text>
          </View>

          {GROUPS.map(({ type, title, icon: Icon }) => (
            <View key={type} style={styles.group}>
              <View style={styles.groupHead}>
                <View style={styles.groupIcon}>
                  <Icon size={15} color={COLORS.goldLight} />
                </View>
                <Text style={styles.groupTitle}>{title}</Text>
              </View>

              {PAYMENT_METHODS.filter(
                (method) => method.type === type
              ).map((method) => (
                <MethodRow
                  key={method.id}
                  method={method}
                  selected={selectedMethod === method.id}
                  onSelect={() => setSelectedMethod(method.id)}
                />
              ))}
            </View>
          ))}

          {/* SECURITY */}
          <View style={styles.notice}>
            <View style={styles.noticeIcon}>
              <ShieldCheck size={18} color={COLORS.gold} />
            </View>

            <View style={styles.noticeText}>
              <Text style={styles.noticeTitle}>Secure checkout</Text>
              <Text style={styles.noticeDesc}>
                Your payment selection is handled securely. This is currently a
                frontend demonstration.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* PURCHASE BAR */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>Total payment</Text>
            <Text style={styles.bottomAmount}>
              {formatPrice(total)}
            </Text>
          </View>

          <Pressable
            onPress={handleContinue}
            disabled={!selectedMethod}
            accessibilityRole="button"
            accessibilityState={{ disabled: !selectedMethod }}
            style={({ pressed }) => [
              styles.continueBtn,
              !selectedMethod && styles.continueBtnDisabled,
              pressed && selectedMethod && styles.pressed,
            ]}
          >
            {selectedMethod ? (
              <LinearGradient
                colors={[COLORS.goldLight, COLORS.gold]}
                style={styles.continueGradient}
              >
                <Text style={styles.continueText}>Continue</Text>
                <ArrowRight size={18} color={COLORS.ink} />
              </LinearGradient>
            ) : (
              <View style={styles.continueGradient}>
                <Text style={styles.continueTextDisabled}>
                  Choose a method
                </Text>
              </View>
            )}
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
    transform: [{ scale: 0.98 }],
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

  /* Steps */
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

  /* Scroll */
  scroll: {
    paddingHorizontal: PAD,
    paddingTop: 16,
    paddingBottom: 24,
  },

  /* Total card */
  totalCard: {
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
  },
  totalTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalLabel: {
    color: COLORS.goldLight,
    fontSize: 13,
    fontWeight: "600",
  },
  totalAmount: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginTop: 6,
  },
  totalIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: COLORS.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  totalDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.09)",
    marginVertical: 18,
  },
  totalFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  totalFooterText: {
    flex: 1,
  },
  totalEvent: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  totalQty: {
    color: COLORS.sub,
    fontSize: 12,
    marginTop: 4,
  },
  awaitingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: COLORS.goldSoft,
  },
  awaitingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.goldLight,
  },
  awaitingText: {
    color: COLORS.goldLight,
    fontSize: 12,
    fontWeight: "700",
  },

  /* Section */
  sectionHead: {
    marginTop: 28,
    marginBottom: 6,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
  },
  group: {
    marginTop: 20,
  },
  groupHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  groupIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  groupTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },

  /* Method rows */
  method: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    marginBottom: 10,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  methodSelected: {
    borderColor: COLORS.gold,
    backgroundColor: "rgba(212,175,55,0.07)",
  },
  methodTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.raised,
    alignItems: "center",
    justifyContent: "center",
  },
  methodTileSelected: {
    backgroundColor: "rgba(212,175,55,0.16)",
  },
  methodInitials: {
    color: COLORS.sub,
    fontSize: 12,
    fontWeight: "900",
  },
  methodInitialsSelected: {
    color: COLORS.goldLight,
  },
  methodText: {
    flex: 1,
  },
  methodName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },
  methodDesc: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#55555F",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
  },

  /* Notice */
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

  /* Purchase bar */
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PAD,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: "rgba(12,12,17,0.98)",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  bottomAmount: {
    color: COLORS.goldLight,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 2,
  },
  continueBtn: {
    width: 176,
    height: 52,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: COLORS.gold,
  },
  continueBtnDisabled: {
    backgroundColor: COLORS.raised,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  continueGradient: {
    flex: 1,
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
  continueTextDisabled: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: "700",
  },
});
