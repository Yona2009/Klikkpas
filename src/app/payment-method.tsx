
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
import { Logo } from "idn-finlogos/react-native";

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

type PaymentType = "ewallet" | "qris" | "bank" | "card";

type PaymentMethod = {
  id: string;
  name: string;
  description: string;
  type: PaymentType;
  initials: string;
  logoSlug: string;
  secondaryLogoSlug?: string;
};

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "gopay",
    name: "GoPay",
    description: "Pay using GoPay",
    type: "ewallet",
    initials: "G",
    logoSlug: "gopay",
  },
  {
    id: "dana",
    name: "DANA",
    description: "Pay using DANA",
    type: "ewallet",
    initials: "D",
    logoSlug: "dana",
  },
  {
    id: "ovo",
    name: "OVO",
    description: "Pay using OVO",
    type: "ewallet",
    initials: "O",
    logoSlug: "ovo",
  },
  {
    id: "shopeepay",
    name: "ShopeePay",
    description: "Pay using ShopeePay",
    type: "ewallet",
    initials: "S",
    logoSlug: "shopee-pay",
  },
  {
    id: "qris",
    name: "QRIS",
    description: "Scan QR code to pay",
    type: "qris",
    initials: "QR",
    logoSlug: "qris",
  },
  {
    id: "bca",
    name: "BCA Virtual Account",
    description: "Transfer through BCA",
    type: "bank",
    initials: "BCA",
    logoSlug: "bca",
  },
  {
    id: "bni",
    name: "BNI Virtual Account",
    description: "Transfer through BNI",
    type: "bank",
    initials: "BNI",
    logoSlug: "bni",
  },
  {
    id: "bri",
    name: "BRI Virtual Account",
    description: "Transfer through BRI",
    type: "bank",
    initials: "BRI",
    logoSlug: "bri",
  },
  {
    id: "mandiri",
    name: "Mandiri Virtual Account",
    description: "Transfer through Mandiri",
    type: "bank",
    initials: "MDR",
    logoSlug: "mandiri",
  },
  {
    id: "card",
    name: "Credit / Debit Card",
    description: "Visa, Mastercard and others",
    type: "card",
    initials: "CARD",
    logoSlug: "visa",
    secondaryLogoSlug: "mastercard",
  },
];

const GROUPS: {
  type: PaymentType;
  title: string;
  icon: LucideIcon;
}[] = [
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
        <View style={styles.logoContainer}>
          <Logo
            slug={method.logoSlug}
            width={method.secondaryLogoSlug ? 20 : 38}
            height={method.secondaryLogoSlug ? 20 : 26}
          />

          {method.secondaryLogoSlug && (
            <Logo
              slug={method.secondaryLogoSlug}
              width={20}
              height={20}
            />
          )}
        </View>
      </View>

      <View style={styles.methodText}>
        <Text style={styles.methodName}>{method.name}</Text>
        <Text style={styles.methodDesc}>
          {method.description}
        </Text>
      </View>

      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && (
          <Check size={13} color={COLORS.ink} strokeWidth={3} />
        )}
      </View>
    </Pressable>
  );
}

export default function PaymentMethodScreen() {
  const router = useRouter();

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
  }>();

  const [selectedMethod, setSelectedMethod] = useState("");

  const ticketCategory = params.ticketCategory || "Regular";

  const date =
    params.date ||
    (params.dateStart && params.dateEnd
      ? `${params.dateStart} – ${params.dateEnd}`
      : "Date to be announced");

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
        date,
        dateStart: params.dateStart || "",
        dateEnd: params.dateEnd || "",
        venueId: params.venueId || "",
        venueName: params.venueName || "",
        location: params.location || "",
        price: String(price),
        poster: params.poster || "",
        tag: params.tag || "",
        quantity: String(quantity),
        subtotal: String(subtotal),
        serviceFee: String(serviceFee),
        total: String(total),
        paymentMethod: selected?.name || "Payment method",
        paymentMethodId: selected?.id || "",
      },
    });
  };

  return (
    <>
      <StatusBar style="light" />

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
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

        {/* CONTENT */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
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

          {/* EVENT INFORMATION */}
          <View style={styles.eventInfo}>
            <Text style={styles.eventInfoTitle}>Event information</Text>

            <Text style={styles.eventInfoText}>
              {params.artist || "Artist"}
            </Text>

            <Text style={styles.eventInfoText}>{date}</Text>

            <Text style={styles.eventInfoText}>
              {params.venueName ||
                params.location ||
                "Venue to be announced"}
            </Text>
          </View>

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

        {/* BOTTOM PAYMENT BAR */}
        <View style={styles.bottomBar}>
          <View style={styles.bottomInfo}>
            <Text style={styles.bottomLabel}>TOTAL PAYMENT</Text>
            <Text style={styles.bottomAmount}>
              {formatPrice(total)}
            </Text>
          </View>

          <Pressable
            onPress={handleContinue}
            disabled={!selectedMethod}
            accessibilityRole="button"
            accessibilityLabel="Continue to payment"
            style={({ pressed }) => [
              styles.continueButton,
              !selectedMethod && styles.continueButtonDisabled,
              pressed && selectedMethod && styles.pressed,
            ]}
          >
            <LinearGradient
              colors={
                selectedMethod
                  ? [COLORS.goldLight, COLORS.gold]
                  : ["#55504A", "#403B35"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />

            <Text style={styles.continueText}>Continue</Text>
            <ArrowRight size={17} color={COLORS.ink} />
          </Pressable>
        </View>
      </SafeAreaView>
    </>
  );
}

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

  /* Scroll */
  scroll: {
    paddingHorizontal: PAD,
    paddingTop: 16,
    paddingBottom: 180,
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
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -0.5,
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

  /* Event information */
  eventInfo: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  eventInfoTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 3,
  },
  eventInfoText: {
    color: COLORS.sub,
    fontSize: 12,
    lineHeight: 18,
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
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  methodTileSelected: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: COLORS.gold,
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

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },

  /* Bottom payment bar */
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    elevation: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PAD,
    paddingTop: 14,
    paddingBottom: 28,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomInfo: {
    flex: 1,
  },
  bottomLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  bottomAmount: {
    color: COLORS.goldLight,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 4,
  },
  continueButton: {
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 14,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  continueButtonDisabled: {
    opacity: 0.55,
  },
  continueText: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: "900",
  },
});
