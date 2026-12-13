
import { useState } from "react";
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
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  Minus,
  Plus,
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
  green: "#48D597",
  white: "#FFFFFF",
  sub: "#B9B9C2",
  muted: "#8E8E99",
  border: "rgba(255,255,255,0.08)",
  ink: "#15110A",
  vip: "#D4AF37",
  premium: "#8C72D6",
  regular: "#438ACB",
};

const PAD = 22;
const MAX_QUANTITY = 6;
const SERVICE_FEE = 5000;

const STEPS = ["Tickets", "Review", "Payment"];

type TicketCategory = {
  id: string;
  name: string;
  description: string;
  price: number;
  availability: string;
  color: string;
};

const TICKET_CATEGORIES: TicketCategory[] = [
  {
    id: "vip",
    name: "VIP",
    description: "Closest view to the stage",
    price: 450000,
    availability: "120 tickets available",
    color: COLORS.vip,
  },
  {
    id: "premium",
    name: "Premium",
    description: "Great view and comfortable area",
    price: 300000,
    availability: "350 tickets available",
    color: COLORS.premium,
  },
  {
    id: "regular",
    name: "Regular",
    description: "Standard concert experience",
    price: 180000,
    availability: "800 tickets available",
    color: COLORS.regular,
  },
];

const formatPrice = (value: number) =>
  `Rp${Math.max(0, value).toLocaleString("id-ID")}`;

/* ---------- Small components ---------- */

function MetaRow({
  icon: Icon,
  text,
}: {
  icon: LucideIcon;
  text: string;
}) {
  return (
    <View style={styles.metaRow}>
      <Icon size={13} color={COLORS.gold} />
      <Text style={styles.metaText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

function StepButton({
  icon: Icon,
  label,
  onPress,
  disabled,
  primary = false,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.stepBtn,
        primary && styles.stepBtnPrimary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Icon size={17} color={primary ? COLORS.ink : COLORS.white} />
    </Pressable>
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

/* ---------- Progress indicator ---------- */

function StepIndicator() {
  const currentStep = 0;

  return (
    <View style={styles.steps}>
      {STEPS.map((label, index) => {
        const active = index === currentStep;
        const completed = index < currentStep;

        return (
          <View key={label} style={styles.step}>
            <View
              style={[
                styles.stepBar,
                (active || completed) && styles.stepBarActive,
              ]}
            />

            <Text
              style={[
                styles.stepLabel,
                active && styles.stepLabelActive,
                completed && styles.stepLabelCompleted,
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

/* ---------- Venue map ---------- */

function VenueZone({
  category,
  selected,
  onPress,
  variant,
}: {
  category: TicketCategory;
  selected: boolean;
  onPress: () => void;
  variant: "vip" | "premium" | "regular";
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Select ${category.name} category`}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.venueZone,
        styles[`venueZone_${variant}`],
        {
          borderColor: selected ? category.color : COLORS.border,
          backgroundColor: selected
            ? `${category.color}30`
            : `${category.color}12`,
        },
        selected && styles.venueZoneSelected,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.zoneIndicator,
          { backgroundColor: category.color },
        ]}
      />

      <Text style={[styles.zoneName, { color: category.color }]}>
        {category.name}
      </Text>

      <Text style={styles.zoneHint}>
        {selected ? "Selected" : "Tap to select"}
      </Text>
    </Pressable>
  );
}

/* ---------- Screen ---------- */

export default function TicketSelectionScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    id: string;
    title: string;
    artist: string;
    category: string;
    date: string;
    location: string;
    price: string;
    poster: string;
    tag: string;
  }>();

  const [selectedCategoryId, setSelectedCategoryId] = useState<
    string | null
  >(null);

  const [quantity, setQuantity] = useState(1);

  const title = params.title || "Untitled event";
  const artist = params.artist || "Unknown artist";
  const date = params.date || "Date to be announced";
  const location = params.location || "Location to be announced";
  const poster = params.poster || "";

  // Ambil harga Regular dari halaman Explore.
  const eventRegularPrice = Number(
    (params.price || "").replace(/[^\d]/g, ""),
  );

  // Harga dasar Regular.
  const regularPrice =
    eventRegularPrice > 0
      ? eventRegularPrice
      : TICKET_CATEGORIES.find((item) => item.id === "regular")?.price ?? 0;

  // Harga Premium 160% dan VIP 250% dari Regular.
  const ticketCategories = TICKET_CATEGORIES.map((item) => {
    if (item.id === "regular") {
      return {
        ...item,
        price: regularPrice,
      };
    }

    if (item.id === "premium") {
      return {
        ...item,
        price: Math.round(regularPrice * 1.6),
      };
    }

    if (item.id === "vip") {
      return {
        ...item,
        price: Math.round(regularPrice * 2.5),
      };
    }

    return item;
  });

  const selectedCategory =
    ticketCategories.find(
      (item) => item.id === selectedCategoryId,
    ) ?? null;

  const unitPrice = selectedCategory?.price ?? 0;
  const subtotal = selectedCategory ? unitPrice * quantity : 0;
  const total = selectedCategory
    ? subtotal + SERVICE_FEE
    : 0;

  const decrease = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const increase = () => {
    setQuantity((current) =>
      Math.min(MAX_QUANTITY, current + 1),
    );
  };

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setQuantity(1);
  };

  const handleContinue = () => {
    if (!selectedCategory) return;

    router.push({
      pathname: "/checkout",
      params: {
        id: params.id || "unknown",
        title,
        artist,
        category: params.category || "",
        ticketCategory: selectedCategory.name,
        date,
        location,
        price: String(unitPrice),
        poster,
        tag: params.tag || "",
        quantity: String(quantity),
        subtotal: String(subtotal),
        serviceFee: String(SERVICE_FEE),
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

          <Text style={styles.headerTitle}>Select tickets</Text>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <StepIndicator />

          <Text style={styles.pageTitle}>Choose your tickets</Text>

          <Text style={styles.pageSubtitle}>
            Select your preferred area on the venue map.
          </Text>

          {/* EVENT */}
          <View style={styles.eventCard}>
            {poster ? (
              <Image
                source={{ uri: poster }}
                style={styles.poster}
              />
            ) : (
              <View
                style={[styles.poster, styles.posterFallback]}
              >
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
              <MetaRow icon={MapPin} text={location} />
            </View>
          </View>

          {/* VENUE MAP */}
          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>Venue map</Text>

              <Text style={styles.sectionSubtitle}>
                Tap an area to choose your ticket
              </Text>
            </View>

            <View style={styles.livePill}>
              <View style={styles.availableDot} />
              <Text style={styles.liveText}>Available</Text>
            </View>
          </View>

          <View style={styles.venueCard}>
            <LinearGradient
              colors={[
                "rgba(212,175,55,0.08)",
                "rgba(18,18,24,0.1)",
              ]}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.stage}>
              <View style={styles.stageLight} />

              <Text style={styles.stageLabel}>STAGE</Text>

              <Text style={styles.stageSub}>
                MAIN PERFORMANCE AREA
              </Text>
            </View>

            <View style={styles.venueDivider}>
              <View style={styles.venueDividerLine} />

              <Text style={styles.venueDividerText}>
                FRONT AREA
              </Text>

              <View style={styles.venueDividerLine} />
            </View>

            <VenueZone
              category={ticketCategories[0]}
              selected={selectedCategoryId === "vip"}
              onPress={() => handleSelectCategory("vip")}
              variant="vip"
            />

            <View style={styles.premiumRow}>
              <VenueZone
                category={ticketCategories[1]}
                selected={selectedCategoryId === "premium"}
                onPress={() => handleSelectCategory("premium")}
                variant="premium"
              />

              <View style={styles.mapAisle}>
                <View style={styles.mapAisleLine} />

                <Text style={styles.mapAisleText}>AISLE</Text>

                <View style={styles.mapAisleLine} />
              </View>

              <View style={styles.premiumDecoration}>
                <View style={styles.premiumDecorationLine} />
                <Text style={styles.premiumDecorationText}>
                  PREMIUM
                </Text>
                <View style={styles.premiumDecorationLine} />
              </View>
            </View>

            <VenueZone
              category={ticketCategories[2]}
              selected={selectedCategoryId === "regular"}
              onPress={() => handleSelectCategory("regular")}
              variant="regular"
            />

            <View style={styles.venueFooter}>
              <Text style={styles.venueFooterText}>
                REAR AREA
              </Text>

              <View style={styles.venueFooterLine} />
            </View>
          </View>

          {/* MAP LEGEND */}
          <View style={styles.legend}>
            {ticketCategories.map((category) => (
              <View key={category.id} style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: category.color },
                  ]}
                />

                <Text style={styles.legendText}>
                  {category.name}
                </Text>
              </View>
            ))}
          </View>

          {/* SELECTED CATEGORY */}
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>
              Selected category
            </Text>

            <View style={styles.demoPill}>
              <Text style={styles.demoText}>
                {selectedCategory?.id === "regular"
                  ? "FROM EXPLORE"
                  : selectedCategory
                    ? "PRICE CALCULATED"
                    : "TICKET PRICE"}
              </Text>
            </View>
          </View>

          {selectedCategory ? (
            <View
              style={[
                styles.ticketCard,
                {
                  borderColor: `${selectedCategory.color}70`,
                },
              ]}
            >
              <LinearGradient
                colors={[
                  `${selectedCategory.color}20`,
                  "rgba(212,175,55,0.01)",
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />

              <View style={styles.ticketHead}>
                <View
                  style={[
                    styles.ticketIcon,
                    {
                      backgroundColor: `${selectedCategory.color}20`,
                    },
                  ]}
                >
                  <Ticket
                    size={20}
                    color={selectedCategory.color}
                  />
                </View>

                <View style={styles.availablePill}>
                  <View style={styles.availableDot} />

                  <Text style={styles.availableText}>
                    Available
                  </Text>
                </View>
              </View>

              <Text style={styles.ticketName}>
                {selectedCategory.name} admission
              </Text>

              <Text style={styles.ticketDesc}>
                {selectedCategory.description}
              </Text>

              <Text style={styles.availabilityText}>
                {selectedCategory.availability}
              </Text>

              <View style={styles.ticketFooter}>
                <View>
                  <Text style={styles.label}>
                    Price per ticket
                  </Text>

                  <Text style={styles.unitPrice}>
                    {formatPrice(unitPrice)}
                  </Text>
                </View>

                <View style={styles.stepper}>
                  <StepButton
                    icon={Minus}
                    label="Remove one ticket"
                    onPress={decrease}
                    disabled={quantity <= 1}
                  />

                  <Text style={styles.stepValue}>
                    {quantity}
                  </Text>

                  <StepButton
                    icon={Plus}
                    label="Add one ticket"
                    onPress={increase}
                    disabled={quantity >= MAX_QUANTITY}
                    primary
                  />
                </View>
              </View>

              <Text style={styles.limit}>
                Up to {MAX_QUANTITY} tickets per order
              </Text>
            </View>
          ) : (
            <View style={styles.ticketCard}>
              <View style={styles.ticketIcon}>
                <Ticket size={20} color={COLORS.gold} />
              </View>

              <Text style={styles.ticketName}>
                No category selected
              </Text>

              <Text style={styles.ticketDesc}>
                Tap VIP, Premium, or Regular on the venue map to
                see ticket prices and availability.
              </Text>
            </View>
          )}

          {/* SECURITY */}
          <View style={styles.notice}>
            <View style={styles.noticeIcon}>
              <ShieldCheck size={18} color={COLORS.gold} />
            </View>

            <View style={styles.noticeText}>
              <Text style={styles.noticeTitle}>
                Secure booking
              </Text>

              <Text style={styles.noticeDesc}>
                Review your selected category and ticket quantity
                before continuing to checkout.
              </Text>
            </View>
          </View>

          {/* ORDER SUMMARY */}
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>
              Order summary
            </Text>

            {selectedCategory ? (
              <>
                <SummaryRow
                  label={`${selectedCategory.name} admission × ${quantity}`}
                  value={formatPrice(subtotal)}
                />

                <SummaryRow
                  label="Service fee"
                  value={formatPrice(SERVICE_FEE)}
                />
              </>
            ) : (
              <Text style={styles.summaryLabel}>
                Select a ticket category to calculate your payment.
              </Text>
            )}

            <View style={styles.summaryDivider} />

            <SummaryRow
              label="Total"
              value={
                selectedCategory ? formatPrice(total) : "-"
              }
              total
            />

            <Text style={styles.demoDisclaimer}>
              * Regular follows Explore. Premium is 160% and VIP is
              250% of the Regular price. Availability is sample data.
            </Text>
          </View>
        </ScrollView>

        {/* PURCHASE BAR */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>
              Total payment
            </Text>

            <Text style={styles.bottomPrice}>
              {selectedCategory ? formatPrice(total) : "-"}
            </Text>
          </View>

          <Pressable
            onPress={handleContinue}
            disabled={!selectedCategory}
            accessibilityRole="button"
            accessibilityState={{
              disabled: !selectedCategory,
            }}
            style={({ pressed }) => [
              styles.continueBtn,
              !selectedCategory && styles.disabled,
              pressed && selectedCategory && styles.pressed,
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

  disabled: {
    opacity: 0.35,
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

  /* Progress indicator */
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
    backgroundColor: COLORS.raised,
  },

  stepBarActive: {
    backgroundColor: COLORS.gold,
  },

  stepLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },

  stepLabelActive: {
    color: COLORS.goldLight,
  },

  stepLabelCompleted: {
    color: COLORS.sub,
  },

  /* Page */
  scroll: {
    paddingHorizontal: PAD,
    paddingTop: 16,
    paddingBottom: 145,
  },

  pageTitle: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  pageSubtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
  },

  /* Event */
  eventCard: {
    flexDirection: "row",
    gap: 14,
    padding: 14,
    marginTop: 22,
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

  /* Section */
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 30,
    marginBottom: 14,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  livePill: {
    height: 27,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: "rgba(72,213,151,0.1)",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  liveText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "700",
  },

  /* Venue map */
  venueCard: {
    overflow: "hidden",
    padding: 16,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },

  stage: {
    width: "72%",
    height: 76,
    borderRadius: 18,
    backgroundColor: "#302817",
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  stageLight: {
    position: "absolute",
    top: -32,
    width: "85%",
    height: 65,
    borderRadius: 50,
    backgroundColor: "rgba(245,215,122,0.13)",
  },

  stageLabel: {
    color: COLORS.goldLight,
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 3,
  },

  stageSub: {
    color: COLORS.sub,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 4,
  },

  venueDivider: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 17,
  },

  venueDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  venueDividerText: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  venueZone: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderRadius: 16,
    minHeight: 78,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },

  venueZone_vip: {
    width: "76%",
  },

  venueZone_premium: {
    width: "100%",
    minHeight: 100,
  },

  venueZone_regular: {
    width: "100%",
    minHeight: 82,
  },

  venueZoneSelected: {
    borderWidth: 2,
  },

  zoneIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 7,
  },

  zoneName: {
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  zoneHint: {
    color: COLORS.sub,
    fontSize: 10,
    marginTop: 4,
  },

  premiumRow: {
    width: "100%",
    marginVertical: 12,
    alignItems: "center",
  },

  mapAisle: {
    height: 25,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
  },

  mapAisleLine: {
    flex: 1,
    height: 1,
    borderStyle: "dashed",
    borderWidth: 0.5,
    borderColor: COLORS.muted,
  },

  mapAisleText: {
    color: COLORS.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  premiumDecoration: {
    display: "none",
  },

  premiumDecorationLine: {
    display: "none",
  },

  premiumDecorationText: {
    display: "none",
  },

  venueFooter: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
  },

  venueFooterText: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  venueFooterLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  /* Legend */
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 20,
    marginTop: 16,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  legendText: {
    color: COLORS.sub,
    fontSize: 11,
    fontWeight: "700",
  },

  demoPill: {
    height: 25,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: COLORS.goldSoft,
    justifyContent: "center",
  },

  demoText: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.7,
  },

  /* Ticket category */
  ticketCard: {
    overflow: "hidden",
    padding: 18,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  ticketHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  ticketIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.goldSoft,
  },

  availablePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: "rgba(72,213,151,0.1)",
  },

  availableDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.green,
  },

  availableText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "700",
  },

  ticketName: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 16,
  },

  ticketDesc: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
    lineHeight: 19,
  },

  availabilityText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 9,
  },

  ticketFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  label: {
    color: COLORS.muted,
    fontSize: 12,
  },

  unitPrice: {
    color: COLORS.goldLight,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 4,
  },

  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 4,
    borderRadius: 16,
    backgroundColor: COLORS.raised,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },

  stepBtnPrimary: {
    backgroundColor: COLORS.gold,
  },

  stepValue: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
    minWidth: 30,
    textAlign: "center",
  },

  limit: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 14,
  },

  /* Notice */
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
    marginTop: 22,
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

  /* Summary */
  summary: {
    padding: 18,
    marginTop: 22,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },

  summaryTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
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

  demoDisclaimer: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 15,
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