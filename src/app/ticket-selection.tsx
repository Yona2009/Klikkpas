
import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Image,
  Modal,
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
  Eye,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  X,
  type LucideIcon,
} from "lucide-react-native";

import {
  VenueMapSvg,
  StageView3D,
  getVenueLayout,
  getZoneSeat,
  type MapSeat,
  type VenueKey,
} from "@/components/venue/VenueMap";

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
};

const PAD = 22;
const MAX_QUANTITY = 6;
const SERVICE_FEE = 5000;

type VenueType = VenueKey;

type TicketCategory = {
  id: string;
  name: string;
  description: string;
  price: number;
  availability: string;
  color: string;
  group: string;
};

const formatPrice = (value: number) =>
  `Rp${Math.max(0, value).toLocaleString("id-ID")}`;

const makeCategory = (
  id: string,
  name: string,
  description: string,
  price: number,
  color: string,
  group: string,
): TicketCategory => ({
  id,
  name,
  description,
  price,
  availability: "Available",
  color,
  group,
});

/* ---------- Venue ticket data ---------- */

const JIS_TICKETS: TicketCategory[] = [
  makeCategory("vip", "VIP Package", "Standing area closest to the stage", 6000000, "#F04462", "VIP"),
  makeCategory("festival-a", "Festival A", "Unnumbered area near the stage", 4500000, "#9580E8", "Festival"),
  makeCategory("festival-b", "Festival B", "Area behind Festival A", 3800000, "#65D3D4", "Festival"),
  makeCategory("cat-1", "CAT 1", "Numbered seating", 4000000, "#2879E8", "Category"),
  makeCategory("cat-2", "CAT 2", "Numbered seating", 3550000, "#E95B9F", "Category"),
  makeCategory("cat-3", "CAT 3", "Numbered seating", 2700000, "#F0C52F", "Category"),
  makeCategory("cat-4", "CAT 4", "Numbered seating", 2400000, "#42CE83", "Category"),
  makeCategory("cat-5", "CAT 5", "Numbered seating", 1700000, "#C34AE0", "Category"),
  makeCategory("cat-6", "CAT 6", "Numbered seating", 1300000, "#F07842", "Category"),
];

const createGBKTickets = (basePrice: number): TicketCategory[] => {
  const tickets: TicketCategory[] = [];

  ["A", "B", "C", "D"].forEach((zone) => {
    tickets.push(
      makeCategory(
        `vip-${zone.toLowerCase()}`,
        `VIP ${zone}`,
        `Premium VIP section ${zone}`,
        Math.round(basePrice * 2.5),
        "#A18BEA",
        "VIP",
      ),
    );
  });

  ["A", "B", "C", "D"].forEach((zone) => {
    tickets.push(
      makeCategory(
        `p-${zone.toLowerCase()}`,
        `P-${zone}`,
        `Premium section ${zone}`,
        Math.round(basePrice * 1.8),
        "#F18EAA",
        "Premium",
      ),
    );
  });

  for (let section = 1; section <= 12; section++) {
    tickets.push(
      makeCategory(
        `section-${section}`,
        `Section ${section}`,
        `Stadium seating section ${section}`,
        Math.round(basePrice * 1.4),
        "#F0A51C",
        "Numbered Seating",
      ),
    );
  }

  for (let section = 1; section <= 12; section++) {
    ["A", "B"].forEach((side) => {
      tickets.push(
        makeCategory(
          `section-${section}${side.toLowerCase()}`,
          `${section}${side}`,
          `Upper seating ${section}${side}`,
          basePrice,
          "#E94E83",
          "Upper Seating",
        ),
      );
    });
  }

  return tickets;
};

const createArenaTickets = (basePrice: number): TicketCategory[] => [
  makeCategory("vip-squad", "VIP Squad", "Premium area closest to the stage", Math.round(basePrice * 2.5), "#2879E8", "VIP"),
  makeCategory("neo-city-1", "NEO CITY 1", "Inner standing area", Math.round(basePrice * 1.8), "#D4F52C", "NEO CITY"),
  makeCategory("neo-city-2", "NEO CITY 2", "Inner standing area", Math.round(basePrice * 1.8), "#D4F52C", "NEO CITY"),
  makeCategory("neo-city-3", "NEO CITY 3", "Inner standing area", Math.round(basePrice * 1.8), "#D4F52C", "NEO CITY"),
  makeCategory("neo-city-4", "NEO CITY 4", "Inner standing area", Math.round(basePrice * 1.8), "#D4F52C", "NEO CITY"),
  makeCategory("cat-1", "CAT 1", "Premium numbered seating", Math.round(basePrice * 2), "#F36A27", "Category"),
  makeCategory("cat-2", "CAT 2", "Numbered seating", Math.round(basePrice * 1.7), "#C52B38", "Category"),
  makeCategory("cat-3", "CAT 3", "Numbered seating", Math.round(basePrice * 1.4), "#8551B8", "Category"),
  makeCategory("cat-4", "CAT 4", "Numbered seating", Math.round(basePrice * 1.2), "#E77DBB", "Category"),
  makeCategory("cat-5", "CAT 5", "Standard numbered seating", basePrice, "#159C55", "Category"),
];

const detectVenue = (
  venueId: string,
  location: string,
): VenueType => {
  const value = `${venueId} ${location}`.toLowerCase();

  if (value.includes("gbk") || value.includes("gelora bung karno")) {
    return "gbk";
  }

  if (value.includes("jakarta arena") || value.includes("indonesia arena")) {
    return "arena";
  }

  return "jis";
};

const VENUE_NAMES: Record<VenueType, string> = {
  jis: "Jakarta International Stadium",
  gbk: "Gelora Bung Karno",
  arena: "Jakarta Arena",
};

const VENUE_DESCRIPTIONS: Record<VenueType, string> = {
  jis: "VIP, Festival, and CAT numbered seating",
  gbk: "VIP, premium, and numbered stadium sections",
  arena: "VIP Squad, NEO CITY, and CAT sections",
};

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

/* ---------- Screen ---------- */

export default function TicketSelectionScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    id: string;
    title: string;
    artist: string;
    category: string;
    date: string;
    dateStart: string;
    dateEnd: string;
    venueId: string;
    location: string;
    price: string;
    poster: string;
    tag: string;
  }>();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [seat, setSeat] = useState<MapSeat | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const title = params.title || "Untitled event";
  const artist = params.artist || "Unknown artist";
  const date =
    params.date ||
    (params.dateStart && params.dateEnd
      ? `${params.dateStart} – ${params.dateEnd}`
      : "Date to be announced");
  const location = params.location || "Location to be announced";
  const poster = params.poster || "";

  const venue = detectVenue(params.venueId || "", location);
  const venueName = VENUE_NAMES[venue];

  const layout = useMemo(() => getVenueLayout(venue), [venue]);

  const eventRegularPrice = Number(
    (params.price || "").replace(/[^\d]/g, ""),
  );

  const regularPrice = eventRegularPrice > 0 ? eventRegularPrice : 180000;

  const ticketCategories = useMemo(() => {
    if (venue === "jis") return JIS_TICKETS;
    if (venue === "gbk") return createGBKTickets(regularPrice);
    return createArenaTickets(regularPrice);
  }, [venue, regularPrice]);

  const selectedCategory =
    ticketCategories.find((item) => item.id === selectedCategoryId) ?? null;

  const unitPrice = selectedCategory?.price ?? 0;
  const subtotal = selectedCategory ? unitPrice * quantity : 0;
  const total = selectedCategory ? subtotal + SERVICE_FEE : 0;

  const viewSeat: MapSeat | null =
    selectedCategoryId === null
      ? null
      : seat && seat.catId === selectedCategoryId
        ? seat
        : getZoneSeat(layout, selectedCategoryId);

  const decrease = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const increase = () => {
    setQuantity((current) => Math.min(MAX_QUANTITY, current + 1));
  };

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setQuantity(1);
    setSeat(null);
  };

  const handleMapSelect = (categoryId: string, mapSeat?: MapSeat) => {
    setSelectedCategoryId(categoryId);
    setQuantity(1);
    setSeat(mapSeat ?? null);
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
        ticketCategoryId: selectedCategory.id,
        date,
        dateStart: params.dateStart || "",
        dateEnd: params.dateEnd || "",
        venueId: params.venueId || venue,
        venueName,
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

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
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
          <Text style={styles.pageTitle}>Choose your tickets</Text>
          <Text style={styles.pageSubtitle}>
            Select your preferred area on the venue map.
          </Text>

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
              <MetaRow icon={MapPin} text={location} />
            </View>
          </View>

          <View style={styles.venueInfoCard}>
            <View style={styles.venueInfoTop}>
              <View style={styles.venueIcon}>
                <MapPin size={18} color={COLORS.gold} />
              </View>

              <View style={styles.venueInfoText}>
                <Text style={styles.venueInfoLabel}>SELECTED VENUE</Text>
                <Text style={styles.venueInfoName}>{venueName}</Text>
              </View>
            </View>

            <Text style={styles.venueInfoDescription}>
              {VENUE_DESCRIPTIONS[venue]}
            </Text>
          </View>

          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>Venue map</Text>
            </View>

            <View style={styles.livePill}>
              <View style={styles.availableDot} />
              <Text style={styles.liveText}>Available</Text>
            </View>
          </View>

          <View style={styles.venueCard}>
            <VenueMapSvg
              venue={venue}
              categories={ticketCategories}
              selectedId={selectedCategoryId}
              selectedSeat={seat}
              onSelect={handleMapSelect}
            />
          </View>

          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>Ticket categories</Text>
              <Text style={styles.sectionSubtitle}>
                {ticketCategories.length} available ticket sections
              </Text>
            </View>
          </View>

          {ticketCategories.map((category) => {
            const selected = selectedCategoryId === category.id;

            return (
              <Pressable
                key={category.id}
                onPress={() => handleSelectCategory(category.id)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.categoryCard,
                  selected && {
                    borderColor: category.color,
                    backgroundColor: `${category.color}12`,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.categoryColor,
                    { backgroundColor: category.color },
                  ]}
                />

                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <Text style={styles.categoryDescription}>
                    {category.description}
                  </Text>
                  <Text style={styles.categoryAvailability}>
                    {category.availability}
                  </Text>
                </View>

                <View style={styles.categoryPriceWrap}>
                  <Text style={styles.categoryPrice}>
                    {formatPrice(category.price)}
                  </Text>

                  <View
                    style={[
                      styles.radio,
                      selected && { borderColor: category.color },
                    ]}
                  >
                    {selected && (
                      <View
                        style={[
                          styles.radioInner,
                          { backgroundColor: category.color },
                        ]}
                      />
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}

          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Selected ticket</Text>
            <View style={styles.demoPill}>
              <Text style={styles.demoText}>
                {selectedCategory ? "SELECTED" : "NOT SELECTED"}
              </Text>
            </View>
          </View>

          {selectedCategory ? (
            <View
              style={[
                styles.ticketCard,
                { borderColor: `${selectedCategory.color}70` },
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
                    { backgroundColor: `${selectedCategory.color}20` },
                  ]}
                >
                  <Ticket size={20} color={selectedCategory.color} />
                </View>

                <View style={styles.availablePill}>
                  <View style={styles.availableDot} />
                  <Text style={styles.availableText}>Available</Text>
                </View>
              </View>

              <Text style={styles.ticketName}>{selectedCategory.name}</Text>
              <Text style={styles.ticketDesc}>
                {selectedCategory.description}
              </Text>

              <View style={styles.ticketFooter}>
                <View>
                  <Text style={styles.label}>Price per ticket</Text>
                  <Text style={styles.unitPrice}>
                    {formatPrice(unitPrice)}
                  </Text>
                </View>

                <View style={styles.stepper}>
                  <Pressable
                    onPress={increase}
                    disabled={quantity >= MAX_QUANTITY}
                    hitSlop={8}
                    style={({ pressed }) => [
                      styles.stepBtn,
                      pressed && quantity < MAX_QUANTITY && styles.pressed,
                      quantity >= MAX_QUANTITY && styles.disabled,
                    ]}
                  >
                    <Plus size={20} color={COLORS.goldLight} />
                  </Pressable>

                  <Text style={styles.stepValue}>{quantity}</Text>

                  <Pressable
                    onPress={decrease}
                    disabled={quantity <= 1}
                    hitSlop={8}
                    style={({ pressed }) => [
                      styles.stepBtn,
                      pressed && quantity > 1 && styles.pressed,
                      quantity <= 1 && styles.disabled,
                    ]}
                  >
                    <Minus size={20} color={COLORS.goldLight} />
                  </Pressable>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.emptyTicketCard}>
              <Ticket size={22} color={COLORS.gold} />
              <Text style={styles.ticketName}>No ticket selected</Text>
              <Text style={styles.ticketDesc}>
                Choose an available section above to see its price and select
                your ticket quantity.
              </Text>
            </View>
          )}

          {viewSeat && (
            <Pressable
              onPress={() => setViewOpen(true)}
              style={({ pressed }) => [
                styles.viewBtn,
                pressed && styles.pressed,
              ]}
            >
              <Eye size={16} color={COLORS.gold} />
              <Text style={styles.viewBtnText}>
                View stage from this seat
              </Text>
            </Pressable>
          )}

          <View style={styles.notice}>
            <View style={styles.noticeIcon}>
              <ShieldCheck size={18} color={COLORS.gold} />
            </View>

            <View style={styles.noticeText}>
              <Text style={styles.noticeTitle}>Secure booking</Text>
              <Text style={styles.noticeDesc}>
                Review your selected ticket category and quantity before
                continuing to checkout.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Purchase bottom bar */}
        <View style={styles.bottomBar}>
          <View style={styles.bottomPriceWrap}>
            <Text style={styles.bottomLabel}>TOTAL PAYMENT</Text>
            <Text style={styles.bottomPrice}>
              {selectedCategory ? formatPrice(total) : "-"}
            </Text>
          </View>

          <Pressable
            onPress={handleContinue}
            disabled={!selectedCategory}
            accessibilityRole="button"
            accessibilityState={{ disabled: !selectedCategory }}
            style={({ pressed }) => [
              styles.continueButton,
              !selectedCategory && styles.continueButtonDisabled,
              pressed && selectedCategory && styles.pressed,
            ]}
          >
            <Text style={styles.continueText}>Continue</Text>
            <ArrowRight size={17} color={COLORS.ink} />
          </Pressable>
        </View>
      </SafeAreaView>

      <Modal
        visible={viewOpen && !!viewSeat}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setViewOpen(false)}
      >
        {viewSeat && (
          <SafeAreaView style={styles.modalSafe} edges={["top", "bottom"]}>
            <View style={styles.header}>
              <Pressable
                onPress={() => setViewOpen(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close stage view"
                style={styles.iconBtn}
              >
                <X size={20} color={COLORS.white} />
              </Pressable>

              <Text style={styles.headerTitle}>Stage view</Text>
              <View style={styles.headerSpacer} />
            </View>

            <Text style={styles.viewInfo}>{viewSeat.label}</Text>

            <View style={styles.viewStage}>
              <StageView3D
                layout={layout}
                seat={viewSeat}
                venue={venue}
              />
            </View>

            <Text style={styles.viewHint}>
              Swipe the screen to look around from this position.
            </Text>
          </SafeAreaView>
        )}
      </Modal>
    </>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.35,
  },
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
  scroll: {
    paddingHorizontal: PAD,
    paddingTop: 0,
    paddingBottom: 150,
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
  venueInfoCard: {
    padding: 16,
    marginTop: 18,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
  },
  venueInfoTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  venueIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  venueInfoText: {
    flex: 1,
  },
  venueInfoLabel: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  venueInfoName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 4,
  },
  venueInfoDescription: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 12,
  },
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
  availableDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.green,
  },
  venueCard: {
    padding: 12,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  categoryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    marginBottom: 9,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryColor: {
    width: 5,
    alignSelf: "stretch",
    borderRadius: 5,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  categoryDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  categoryAvailability: {
    color: COLORS.green,
    fontSize: 9,
    fontWeight: "700",
    marginTop: 6,
  },
  categoryPriceWrap: {
    alignItems: "flex-end",
    gap: 9,
  },
  categoryPrice: {
    color: COLORS.goldLight,
    fontSize: 12,
    fontWeight: "900",
  },
  radio: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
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
  ticketCard: {
    overflow: "hidden",
    padding: 18,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTicketCard: {
    padding: 20,
    borderRadius: 20,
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
    marginTop: 5,
    lineHeight: 19,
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
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    padding: 0,
    backgroundColor: "transparent",
    borderWidth: 0,
  },
  stepBtn: {
    width: 30,
    height: 25,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  stepValue: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "900",
    minWidth: 24,
    textAlign: "center",
  },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.goldLine,
    backgroundColor: COLORS.goldSoft,
  },
  viewBtnText: {
    color: COLORS.goldLight,
    fontSize: 13,
    fontWeight: "700",
  },
  viewInfo: {
    color: COLORS.goldLight,
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 8,
  },
  viewStage: {
    flex: 1,
    marginTop: 12,
    overflow: "hidden",
  },
  viewHint: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "center",
    padding: 14,
  },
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

  /* Purchase bottom bar */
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
  bottomPriceWrap: {
    flex: 1,
  },
  bottomLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  bottomPrice: {
    color: COLORS.goldLight,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 4,
  },
  continueButton: {
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: COLORS.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  continueButtonDisabled: {
    opacity: 0.45,
  },
  continueText: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: "900",
  },
});