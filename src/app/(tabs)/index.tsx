
import { useRouter } from "expo-router";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronRight,
  Flame,
  MapPin,
  Search,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useState } from "react";

import { COLORS } from "../../constants";

type Category = "International" | "K-Pop" | "Boyband" | "Local";

type EventItem = {
  id: string;
  title: string;
  artist: string;
  category: Category;
  date: string;
  location: string;
  price: string;
  poster: string;
  tag: string;
};

const PAD = 20;
const GAP = 14;

const T = {
  bg: COLORS.background,
  surface: COLORS.surface,
  line: COLORS.border,
  text: COLORS.text,
  sub: COLORS.textSecondary,
  muted: COLORS.textMuted,
  gold: COLORS.primary,
  goldSoft: "rgba(214,180,106,0.12)",
  goldLine: COLORS.borderGold,
  ink: "#15110A",
  coral: "#FF6B5B",
};

const events: EventItem[] = [
  {
    id: "1",
    title: "After Hours Til Dawn",
    artist: "The Weeknd",
    category: "International",
    date: "SAMPLE DATE",
    location: "International Stadium",
    price: "Rp850.000",
    poster:
      "https://files.nowre.com/articles/2025/09/541745713_18543642646015243_2123715483220859669_n.jpg",
    tag: "HOT",
  },
  {
    id: "2",
    title: "The Romantic Tour",
    artist: "Bruno Mars",
    category: "International",
    date: "SAMPLE DATE",
    location: "Jakarta International Stadium",
    price: "Rp950.000",
    poster:
      "https://www.newdope.com/content/images/size/w1200/2026/01/bruno-tour.jpg",
    tag: "POPULAR",
  },
  {
    id: "3",
    title: "Deadline World Tour",
    artist: "BLACKPINK",
    category: "K-Pop",
    date: "SAMPLE DATE",
    location: "International Stadium",
    price: "Rp1.200.000",
    poster:
      "https://i.pinimg.com/736x/a6/0d/e4/a60de4d6f5299e382a4b37020aef3b58.jpg",
    tag: "TRENDING",
  },
  {
    id: "4",
    title: "Into The Millennium",
    artist: "Backstreet Boys",
    category: "Boyband",
    date: "SAMPLE DATE",
    location: "Concert Arena",
    price: "Rp750.000",
    poster:
      "https://i.pinimg.com/1200x/92/d0/66/92d0660d458b7213eb45399379f7979a.jpg",
    tag: "POPULAR",
  },
  {
    id: "6",
    title: "Lights and Poetry",
    artist: "Hindia",
    category: "Local",
    date: "SAMPLE DATE",
    location: "Jakarta",
    price: "Rp250.000",
    poster: "https://pbs.twimg.com/media/G59-haPaEAAtxzE.jpg",
    tag: "LOCAL",
  },
  {
    id: "7",
    title: "BABYMONSTER",
    artist: "BABYMONSTER",
    category: "K-Pop",
    date: "SAMPLE DATE",
    location: "Jakarta Arena",
    price: "Rp950.000",
    poster:
      "https://i.pinimg.com/736x/01/0c/28/010c28a9ddb56b56f20a0d4c9dae3d2d.jpg",
    tag: "HOT",
  },
  {
    id: "15",
    title: "The Eras Experience",
    artist: "Taylor Swift",
    category: "International",
    date: "SAMPLE DATE",
    location: "International Stadium",
    price: "Rp1.800.000",
    poster:
      "https://i.pinimg.com/1200x/bd/3b/f4/bd3bf451ebb9ec3be26c25ca98ea0808.jpg",
    tag: "POPULAR",
  },
  {
    id: "19",
    title: "A Musical Night",
    artist: "Tulus",
    category: "Local",
    date: "SAMPLE DATE",
    location: "Jakarta Convention Center",
    price: "Rp350.000",
    poster:
      "https://i.pinimg.com/1200x/2c/05/15/2c0515823062b770b1f826c7926635c7.jpg",
    tag: "LOCAL",
  },
];

function TagPill({ label }: { label: string }) {
  const isHot = label === "HOT";

  return (
    <View style={[styles.tag, isHot ? styles.tagHot : styles.tagGold]}>
      {isHot && <Flame size={11} color={T.coral} />}
      <Text
        style={[
          styles.tagText,
          { color: isHot ? T.coral : T.gold },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

function SectionHeader({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? (
          <Text style={styles.sectionSubtitle}>{subtitle}</Text>
        ) : null}
      </View>

      {action && onAction ? (
        <Pressable
          onPress={onAction}
          style={styles.sectionAction}
          hitSlop={8}
        >
          <Text style={styles.sectionActionText}>{action}</Text>
          <ChevronRight size={15} color={T.gold} />
        </Pressable>
      ) : null}
    </View>
  );
}

function FeaturedCard({
  event,
  width,
  onPress,
}: {
  event: EventItem;
  width: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.featuredCard,
        { width },
        pressed && styles.pressed,
      ]}
    >
      <Image
        source={{ uri: event.poster }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <LinearGradient
        colors={[
          "rgba(8,8,8,0.02)",
          "rgba(8,8,8,0.42)",
          "rgba(8,8,8,0.97)",
        ]}
        locations={[0.15, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.featuredContent}>
        <Text style={styles.featuredArtist}>{event.artist}</Text>
        <Text style={styles.featuredTitle} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.metaRow}>
          <CalendarDays size={13} color={T.sub} />
          <Text style={styles.metaText}>{event.date}</Text>
        </View>

        <View style={styles.metaRow}>
          <MapPin size={13} color={T.sub} />
          <Text style={styles.metaText} numberOfLines={1}>
            {event.location}
          </Text>
        </View>

        <View style={styles.featuredFooter}>
          <View>
            <Text style={styles.priceLabel}>Starting from</Text>
            <Text style={styles.featuredPrice}>{event.price}</Text>
          </View>

          <View style={styles.viewButton}>
            <Text style={styles.viewButtonText}>Explore</Text>
            <ArrowUpRight size={15} color={T.ink} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function EventCard({
  event,
  width,
  onPress,
}: {
  event: EventItem;
  width: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.eventCard,
        { width },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.eventPoster}>
        <Image
          source={{ uri: event.poster }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        <LinearGradient
          colors={["rgba(8,8,8,0)", "rgba(8,8,8,0.35)"]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View style={styles.eventInfo}>
        <Text style={styles.eventArtist} numberOfLines={1}>
          {event.artist}
        </Text>

        <Text style={styles.eventTitle} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.metaRow}>
          <MapPin size={12} color={T.muted} />
          <Text style={styles.eventLocation} numberOfLines={1}>
            {event.location}
          </Text>
        </View>

        <View style={styles.eventFooter}>
          <Text style={styles.eventPrice}>{event.price}</Text>
          <View style={styles.eventArrow}>
            <ArrowUpRight size={14} color={T.gold} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [search, setSearch] = useState("");

  const featuredEvents = events.slice(0, 4);
  const recommendedEvents = events.slice(4);
  const featuredWidth = Math.round(width * 0.82);
  const cardWidth = Math.floor((width - PAD * 2 - GAP) / 2);

  const openExplore = () => {
    router.push("/explore");
  };

  const openConcertDetail = (event: EventItem) => {
    router.push({
      pathname: "/concert/[id]",
      params: { ...event },
    });
  };

  const openNotifications = () => {
    // Halaman notifikasi akan dihubungkan setelah dibuat.
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
      >
        {/* SEARCH AND NOTIFICATION */}
        <View style={styles.topBar}>
          <Pressable
            onPress={openExplore}
            style={styles.searchBox}
          >
            <Search size={19} color={T.muted} />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search concerts, artists, venues"
              placeholderTextColor={T.muted}
              style={styles.searchInput}
              editable={false}
              pointerEvents="none"
            />

            <View style={styles.searchIcon}>
              <ArrowUpRight size={16} color={T.gold} />
            </View>
          </Pressable>

          <Pressable
            onPress={openNotifications}
            style={({ pressed }) => [
              styles.notificationButton,
              pressed && styles.pressed,
            ]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
          >
            <Bell size={20} color={T.gold} />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        {/* FEATURED */}
        <View style={styles.section}>
          <SectionHeader
            title="Featured events"
            action="See all"
            onAction={openExplore}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            decelerationRate="fast"
          >
            {featuredEvents.map((event) => (
              <FeaturedCard
                key={event.id}
                event={event}
                width={featuredWidth}
                onPress={() => openConcertDetail(event)}
              />
            ))}
          </ScrollView>
        </View>

        {/* RECOMMENDED EVENTS */}
        <View style={styles.section}>
          <SectionHeader
            title="Recommended for you"
            subtitle="A selection of events worth checking out"
            action="View all"
            onAction={openExplore}
          />

          <View style={styles.eventGrid}>
            {recommendedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                width={cardWidth}
                onPress={() => openConcertDetail(event)}
              />
            ))}
          </View>
        </View>

        <Text style={styles.disclaimer}>
          Event dates, prices, and poster images are sample data.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: T.bg,
  },
  scroll: {
    paddingTop: 45,
    paddingBottom: 125,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },

  // Top bar
  topBar: {
    marginHorizontal: PAD,
    marginBottom: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  searchBox: {
    flex: 1,
    height: 54,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderRadius: 17,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
  },
  searchInput: {
    flex: 1,
    color: T.text,
    fontSize: 13,
    paddingVertical: 0,
  },
  searchIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationButton: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.goldLine,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: T.coral,
    borderWidth: 1.5,
    borderColor: T.surface,
  },

  // Sections
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    paddingHorizontal: PAD,
    marginBottom: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: T.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    color: T.muted,
    fontSize: 12,
    marginTop: 5,
    lineHeight: 17,
  },
  sectionAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  sectionActionText: {
    color: T.gold,
    fontSize: 12,
    fontWeight: "700",
  },
  horizontalList: {
    paddingHorizontal: PAD,
    gap: GAP,
  },

  // Featured
  featuredCard: {
    height: 340,
    borderRadius: 25,
    overflow: "hidden",
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.goldLine,
  },
  featuredTag: {
    position: "absolute",
    top: 15,
    left: 15,
  },
  featuredContent: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 18,
  },
  featuredArtist: {
    color: T.gold,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 6,
  },
  featuredTitle: {
    color: T.text,
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -0.5,
    lineHeight: 29,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 7,
  },
  metaText: {
    color: T.sub,
    fontSize: 12,
    flex: 1,
  },
  featuredFooter: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 16,
  },
  priceLabel: {
    color: T.muted,
    fontSize: 11,
  },
  featuredPrice: {
    color: T.text,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 3,
  },
  viewButton: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: T.gold,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  viewButtonText: {
    color: T.ink,
    fontSize: 13,
    fontWeight: "800",
  },

  // Tags
  tag: {
    height: 24,
    paddingHorizontal: 9,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  tagGold: {
    backgroundColor: "rgba(15,12,6,0.78)",
    borderColor: T.goldLine,
  },
  tagHot: {
    backgroundColor: "rgba(15,12,6,0.78)",
    borderColor: "rgba(255,107,91,0.45)",
  },
  tagText: {
    fontSize: 10,
    fontWeight: "800",
  },

  // Event cards
  eventGrid: {
    paddingHorizontal: PAD,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
  },
  eventCard: {},
  eventPoster: {
    aspectRatio: 4 / 5,
    borderRadius: 17,
    overflow: "hidden",
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
  },
  eventTag: {
    position: "absolute",
    top: 10,
    left: 10,
  },
  eventInfo: {
    paddingTop: 11,
    paddingHorizontal: 2,
  },
  eventArtist: {
    color: T.gold,
    fontSize: 12,
    fontWeight: "800",
  },
  eventTitle: {
    color: T.text,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 19,
    minHeight: 38,
    marginTop: 3,
  },
  eventLocation: {
    color: T.muted,
    fontSize: 11,
    flex: 1,
  },
  eventFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  eventPrice: {
    color: T.text,
    fontSize: 13,
    fontWeight: "800",
  },
  eventArrow: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  disclaimer: {
    color: T.muted,
    fontSize: 10,
    textAlign: "center",
    marginTop: 2,
    paddingHorizontal: 30,
  },
});