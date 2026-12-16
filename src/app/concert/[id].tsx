
import type { ReactNode } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Image,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Music2,
  Share2,
  ShieldCheck,
  Ticket,
  type LucideIcon,
} from "lucide-react-native";

const COLORS = {
  background: "#08080B",
  surface: "#121218",
  raised: "#1A1A21",
  gold: "#D4AF37",
  goldLight: "#F5D77A",
  goldSoft: "rgba(212,175,55,0.12)",
  goldLine: "rgba(212,175,55,0.32)",
  white: "#FFFFFF",
  sub: "#B9B9C2",
  muted: "#8E8E99",
  border: "rgba(255,255,255,0.08)",
  ink: "#15110A",
  coral: "#FF6B5B",
};

const PAD = 22;

const formatPrice = (value: string) => {
  const number = Number(value.replace(/[^\d]/g, ""));

  if (!Number.isFinite(number) || number <= 0) {
    return value;
  }

  return `Rp${number.toLocaleString("id-ID")}`;
};

/* ---------- Small components ---------- */

function CircleButton({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.circleBtn,
        pressed && styles.pressed,
      ]}
    >
      {icon}
    </Pressable>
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
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function FactRow({
  icon: Icon,
  label,
  value,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  const content = (
    <>
      <View style={styles.factIcon}>
        <Icon size={18} color={COLORS.gold} />
      </View>

      <View style={styles.factText}>
        <Text style={styles.factLabel}>{label}</Text>
        <Text style={styles.factValue}>{value}</Text>
      </View>

      {onPress && <ArrowUpRight size={16} color={COLORS.gold} />}
    </>
  );

  if (!onPress) {
    return <View style={styles.factRow}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${value} in Maps`}
      style={({ pressed }) => [
        styles.factRow,
        pressed && styles.pressed,
      ]}
    >
      {content}
    </Pressable>
  );
}

/* ---------- Screen ---------- */

export default function ConcertDetailScreen() {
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

  const title = params.title || "Untitled event";
  const artist = params.artist || "Unknown artist";
  const category = params.category || "Concert";

  const date =
    params.date ||
    (params.dateStart && params.dateEnd
      ? `${params.dateStart} – ${params.dateEnd}`
      : "Date to be announced");

  const dateStart = params.dateStart || "";
  const dateEnd = params.dateEnd || "";
  const venueId = params.venueId || "";

  const location = params.location || "Location to be announced";
  const hasLocation = Boolean(params.location);

  const price = params.price || "0";
  const poster = params.poster || "";
  const tag = params.tag || "";

  const ticketPrice = formatPrice(price);

  const handleGetTickets = () => {
    router.push({
      pathname: "/ticket-selection",
      params: {
        id: params.id || "unknown",
        title,
        artist,
        category,
        date,
        dateStart,
        dateEnd,
        venueId,
        location,
        price,
        poster,
        tag,
      },
    });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${title} by ${artist}\n${date}\n${location}`,
      });
    } catch (error) {
      console.log("Failed to share event:", error);
    }
  };

  const openMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      location
    )}`;

    Linking.openURL(url).catch((error) =>
      console.log("Failed to open Maps:", error)
    );
  };

  return (
    <>
      <StatusBar style="light" />

      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* HERO */}
          <View style={styles.hero}>
            {poster ? (
              <Image
                source={{ uri: poster }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : (
              <LinearGradient
                colors={["#2A2317", COLORS.surface]}
                style={[
                  StyleSheet.absoluteFill,
                  styles.heroFallback,
                ]}
              >
                <Music2 size={56} color={COLORS.gold} />
              </LinearGradient>
            )}

            <LinearGradient
              colors={[
                "rgba(8,8,11,0.3)",
                "rgba(8,8,11,0.05)",
                "rgba(8,8,11,0.88)",
                COLORS.background,
              ]}
              locations={[0, 0.35, 0.8, 1]}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.topBar}>
              <CircleButton
                label="Go back"
                icon={
                  <ArrowLeft
                    size={20}
                    color={COLORS.white}
                  />
                }
                onPress={() => router.back()}
              />

              <CircleButton
                label="Share event"
                icon={
                  <Share2
                    size={18}
                    color={COLORS.white}
                  />
                }
                onPress={() => void handleShare()}
              />
            </View>

            <View style={styles.heroBody}>
              <Text style={styles.artist}>{artist}</Text>
              <Text style={styles.title}>{title}</Text>
            </View>
          </View>

          {/* CONTENT */}
          <View style={styles.content}>
            <Section title="Event details">
              <View style={styles.card}>
                <FactRow
                  icon={CalendarDays}
                  label="Date"
                  value={date}
                />

                <View style={styles.divider} />

                <FactRow
                  icon={Clock3}
                  label="Time"
                  value="To be announced"
                />

                <View style={styles.divider} />

                <FactRow
                  icon={MapPin}
                  label="Location"
                  value={location}
                  onPress={hasLocation ? openMaps : undefined}
                />
              </View>
            </Section>

            <Section title="About this event">
              <Text style={styles.description}>
                Get ready for an unforgettable live music
                experience. Enjoy an incredible atmosphere,
                amazing performances, and create memories
                with your favorite music.
              </Text>
            </Section>

            <Section title="Tickets">
              <View style={styles.ticketCard}>
                <View style={styles.ticketIcon}>
                  <Ticket
                    size={22}
                    color={COLORS.gold}
                  />
                </View>

                <View style={styles.ticketInfo}>
                  <Text style={styles.ticketName}>
                    Regular admission
                  </Text>

                  <Text style={styles.ticketDesc}>
                    Standard event admission
                  </Text>

                  <Text style={styles.ticketPrice}>
                    {ticketPrice}
                  </Text>
                </View>

                <View style={styles.checkCircle}>
                  <Check
                    size={14}
                    color={COLORS.ink}
                    strokeWidth={3}
                  />
                </View>
              </View>
            </Section>

            <View style={styles.notice}>
              <View style={styles.noticeIcon}>
                <ShieldCheck
                  size={18}
                  color={COLORS.gold}
                />
              </View>

              <View style={styles.noticeText}>
                <Text style={styles.noticeTitle}>
                  Secure ticketing
                </Text>

                <Text style={styles.noticeDesc}>
                  Your ticket information will be available
                  in My Tickets after your order has been
                  completed.
                </Text>
              </View>
            </View>

            <Text style={styles.disclaimer}>
              Event information and ticket prices are sample
              data for development purposes and are not
              official event details.
            </Text>
          </View>
        </ScrollView>

        {/* PURCHASE BAR */}
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>
              Starting from
            </Text>

            <Text style={styles.bottomPrice}>
              {ticketPrice}
            </Text>
          </View>

          <Pressable
            onPress={handleGetTickets}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.buyBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.buyText}>
              Get tickets
            </Text>

            <ArrowRight
              size={18}
              color={COLORS.ink}
            />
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

  scroll: {
    paddingBottom: 130,
  },

  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Hero */

  hero: {
    height: 460,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
  },

  heroFallback: {
    alignItems: "center",
    justifyContent: "center",
  },

  topBar: {
    position: "absolute",
    top: 35,
    left: PAD,
    right: PAD,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(8,8,11,0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  heroBody: {
    position: "absolute",
    left: PAD,
    right: PAD,
    bottom: 30,
  },

  artist: {
    color: COLORS.goldLight,
    fontSize: 15,
    fontWeight: "700",
  },

  title: {
    color: COLORS.white,
    fontSize: 32,
    lineHeight: 37,
    fontWeight: "800",
    letterSpacing: -0.9,
    marginTop: 6,
  },

  /* Content */

  content: {
    paddingHorizontal: PAD,
    marginTop: 4,
  },

  section: {
    marginTop: 30,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 14,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },

  factRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
  },

  factIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  factText: {
    flex: 1,
  },

  factLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },

  factValue: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 3,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  description: {
    color: COLORS.sub,
    fontSize: 14,
    lineHeight: 23,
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
    borderColor: COLORS.goldLine,
  },

  ticketIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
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

  ticketPrice: {
    color: COLORS.goldLight,
    fontSize: 16,
    fontWeight: "900",
    marginTop: 6,
  },

  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.gold,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Notice */

  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
    marginTop: 26,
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

  disclaimer: {
    color: "#66666F",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 24,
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
    backgroundColor: "rgba(12,12,17,0.97)",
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

  buyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: COLORS.gold,
  },

  buyText: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: "800",
  },
});
