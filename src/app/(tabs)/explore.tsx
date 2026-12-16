
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import {
  Image,
  Keyboard,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Clock3,
  Flame,
  Globe,
  MapPin,
  Music2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
  type LucideIcon,
} from "lucide-react-native";

import { COLORS } from "../../constants";

type Category = "All" | "International" | "K-Pop" | "Boyband" | "Local";

type VenueId = "jis" | "gbk" | "jakarta-arena";

type EventItem = {
  id: string;
  title: string;
  artist: string;
  category: Exclude<Category, "All">;
  dateStart: string;
  dateEnd: string;
  venueId: VenueId;
  location: string;
  price: string;
  poster: string;
  tag: string;
};

const HISTORY_KEY = "klikkpas_search_history";
const MAX_HISTORY = 10;
const PAD = 20;
const GAP = 14;
const HERO_RATIO = 0.82;
const HOT_TAGS = ["HOT", "TRENDING", "POPULAR"];

const TRENDING_SEARCHES = [
  "BTS",
  "Coldplay",
  "BLACKPINK",
  "Taylor Swift",
  "Jakarta",
];

const T = {
  bg: COLORS.background,
  surface: COLORS.surface,
  raised: "#1A1A21",
  line: COLORS.border,
  text: COLORS.text,
  sub: COLORS.textSecondary,
  muted: COLORS.textMuted,
  gold: COLORS.primary,
  goldSoft: "rgba(212,175,55,0.12)",
  goldLine: "rgba(212,175,55,0.32)",
  ink: "#15110A",
  coral: "#FF6B5B",
};

const CATEGORIES: { key: Category; icon: LucideIcon }[] = [
  { key: "All", icon: Sparkles },
  { key: "International", icon: Globe },
  { key: "K-Pop", icon: Star },
  { key: "Boyband", icon: Users },
  { key: "Local", icon: MapPin },
];

const VENUES: Record<VenueId, string> = {
  jis: "Jakarta International Stadium",
  gbk: "Gelora Bung Karno",
  "jakarta-arena": "Jakarta Arena",
};

/* ---------- Date formatter ---------- */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatEventDate(dateStart: string, dateEnd: string) {
  const [startYear, startMonth, startDay] = dateStart.split("-").map(Number);
  const [endYear, endMonth, endDay] = dateEnd.split("-").map(Number);

  const startMonthName = MONTHS[startMonth - 1];
  const endMonthName = MONTHS[endMonth - 1];

  if (dateStart === dateEnd) {
    return `${startDay} ${startMonthName} ${startYear}`;
  }

  if (startYear === endYear && startMonth === endMonth) {
    return `${startDay}–${endDay} ${startMonthName} ${startYear}`;
  }

  if (startYear === endYear) {
    return `${startDay} ${startMonthName} – ${endDay} ${endMonthName} ${startYear}`;
  }

  return `${startDay} ${startMonthName} ${startYear} – ${endDay} ${endMonthName} ${endYear}`;
}

/* ---------- Event data ---------- */

const events: EventItem[] = [
  {
    id: "1",
    title: "After Hours Til Dawn",
    artist: "The Weeknd",
    category: "International",
    dateStart: "2027-03-12",
    dateEnd: "2027-03-14",
    venueId: "jis",
    location: VENUES.jis,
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
    dateStart: "2027-04-24",
    dateEnd: "2027-04-25",
    venueId: "jis",
    location: VENUES.jis,
    price: "Rp950.000",
    poster: "https://www.newdope.com/content/images/size/w1200/2026/01/bruno-tour.jpg",
    tag: "POPULAR",
  },
  {
    id: "3",
    title: "Deadline World Tour",
    artist: "BLACKPINK",
    category: "K-Pop",
    dateStart: "2027-06-05",
    dateEnd: "2027-06-06",
    venueId: "jis",
    location: VENUES.jis,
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
    dateStart: "2027-02-20",
    dateEnd: "2027-02-21",
    venueId: "jakarta-arena",
    location: VENUES["jakarta-arena"],
    price: "Rp750.000",
    poster:
      "https://i.pinimg.com/1200x/92/d0/66/92d0660d458b7213eb45399379f7979a.jpg",
    tag: "POPULAR",
  },
  {
    id: "5",
    title: "25th Anniversary Tour",
    artist: "Westlife",
    category: "Boyband",
    dateStart: "2027-01-16",
    dateEnd: "2027-01-17",
    venueId: "jakarta-arena",
    location: VENUES["jakarta-arena"],
    price: "Rp650.000",
    poster:
      "https://cdn-az.allevents.in/events5/banners/18e5c390-bc72-11f0-a21c-5f84b628c251-rimg-w927-h1200-dc171416-gmir.jpg?v=1762585868",
    tag: "CLASSIC",
  },
  {
    id: "6",
    title: "Lights and Poetry",
    artist: "Hindia",
    category: "Local",
    dateStart: "2027-08-14",
    dateEnd: "2027-08-15",
    venueId: "jis",
    location: VENUES.jis,
    price: "Rp250.000",
    poster: "https://pbs.twimg.com/media/G59-haPaEAAtxzE.jpg",
    tag: "LOCAL",
  },
  {
    id: "7",
    title: "BABYMONSTER",
    artist: "BABYMONSTER",
    category: "K-Pop",
    dateStart: "2027-03-27",
    dateEnd: "2027-03-28",
    venueId: "jakarta-arena",
    location: VENUES["jakarta-arena"],
    price: "Rp950.000",
    poster:
      "https://i.pinimg.com/736x/01/0c/28/010c28a9ddb56b56f20a0d4c9dae3d2d.jpg",
    tag: "HOT",
  },
  {
    id: "8",
    title: "Hearts2Hearts",
    artist: "Hearts2Hearts",
    category: "K-Pop",
    dateStart: "2027-05-15",
    dateEnd: "2027-05-15",
    venueId: "jakarta-arena",
    location: VENUES["jakarta-arena"],
    price: "Rp750.000",
    poster:
      "https://i.pinimg.com/1200x/2a/a6/e7/2aa6e719bc81f84f4645a9044a44b45a.jpg",
    tag: "NEW",
  },
  {
    id: "9",
    title: "SYNK: Parallel Line",
    artist: "AESPA",
    category: "K-Pop",
    dateStart: "2027-07-10",
    dateEnd: "2027-07-11",
    venueId: "gbk",
    location: VENUES.gbk,
    price: "Rp1.100.000",
    poster:
      "https://i.pinimg.com/736x/5d/e5/5f/5de55f7ec67626bcb9fa0b4f6a85a9ab.jpg",
    tag: "TRENDING",
  },
  {
    id: "10",
    title: "BTS World Tour 'ARIRANG'",
    artist: "BTS",
    category: "K-Pop",
    dateStart: "2027-10-02",
    dateEnd: "2027-10-04",
    venueId: "gbk",
    location: VENUES.gbk,
    price: "Rp1.500.000",
    poster:
      "https://i.pinimg.com/736x/93/e1/ae/93e1aef0b95067797031133caba1b7b1.jpg",
    tag: "POPULAR",
  },
  {
    id: "11",
    title: "Follow Again",
    artist: "SEVENTEEN",
    category: "K-Pop",
    dateStart: "2027-09-11",
    dateEnd: "2027-09-12",
    venueId: "gbk",
    location: VENUES.gbk,
    price: "Rp1.250.000",
    poster:
      "https://i.pinimg.com/736x/da/e5/6d/dae56dd4c65309b5a5bb4fc31da0e956.jpg",
    tag: "HOT",
  },
  {
    id: "12",
    title: "IVE World Tour 'SHOW WHAT I AM'",
    artist: "IVE",
    category: "K-Pop",
    dateStart: "2027-11-20",
    dateEnd: "2027-11-21",
    venueId: "jis",
    location: VENUES.jis,
    price: "Rp1.300.000",
    poster:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSmRQ8JlNZPzP3PHfRxV5mADYduWAngyPnjKuwV7xXn0OGkJa_KXH2DBt4&s=10",
    tag: "TRENDING",
  },
  {
    id: "13",
    title: "Ready To Be",
    artist: "TWICE",
    category: "K-Pop",
    dateStart: "2027-12-04",
    dateEnd: "2027-12-05",
    venueId: "gbk",
    location: VENUES.gbk,
    price: "Rp1.000.000",
    poster:
      "https://i.pinimg.com/736x/57/a5/39/57a5399de8daa525a88d96c4b813b74e.jpg",
    tag: "POPULAR",
  },
  {
    id: "14",
    title: "2027 CORTIS TOUR",
    artist: "CORTIS",
    category: "K-Pop",
    dateStart: "2027-04-10",
    dateEnd: "2027-04-10",
    venueId: "jakarta-arena",
    location: VENUES["jakarta-arena"],
    price: "Rp1.150.000",
    poster:
      "https://i.pinimg.com/736x/e0/73/2f/e0732f7dfdf484f05d4774e2dfddcda0.jpg",
    tag: "HOT",
  },
  {
    id: "15",
    title: "The Eras Experience",
    artist: "Taylor Swift",
    category: "International",
    dateStart: "2027-11-06",
    dateEnd: "2027-11-08",
    venueId: "jis",
    location: VENUES.jis,
    price: "Rp1.800.000",
    poster:
      "https://i.pinimg.com/1200x/bd/3b/f4/bd3bf451ebb9ec3be26c25ca98ea0808.jpg",
    tag: "POPULAR",
  },
  {
    id: "16",
    title: "Music Of The Spheres",
    artist: "Coldplay",
    category: "International",
    dateStart: "2027-12-17",
    dateEnd: "2027-12-19",
    venueId: "jis",
    location: VENUES.jis,
    price: "Rp1.400.000",
    poster:
      "https://i.pinimg.com/1200x/85/f5/34/85f5348e445c5fe2edf3a87e1de3fb4f.jpg",
    tag: "HOT",
  },
  {
    id: "17",
    title: "Hit Me Hard and Soft: The Tour",
    artist: "Billie Eilish",
    category: "International",
    dateStart: "2027-07-24",
    dateEnd: "2027-07-25",
    venueId: "jakarta-arena",
    location: VENUES["jakarta-arena"],
    price: "Rp1.050.000",
    poster:
      "https://i.pinimg.com/736x/15/96/72/159672928c5809f5b4b9af1876cb3900.jpg",
    tag: "TRENDING",
  },
  {
    id: "18",
    title: "a beautiful blur: the world tour",
    artist: "LANY",
    category: "International",
    dateStart: "2027-09-25",
    dateEnd: "2027-09-26",
    venueId: "gbk",
    location: VENUES.gbk,
    price: "Rp900.000",
    poster:
      "https://i.pinimg.com/736x/13/e6/48/13e648e18b46765bff052c11ba0805f4.jpg",
    tag: "POPULAR",
  },
  {
    id: "19",
    title: "A Musical Night",
    artist: "Tulus",
    category: "Local",
    dateStart: "2027-01-30",
    dateEnd: "2027-01-30",
    venueId: "gbk",
    location: VENUES.gbk,
    price: "Rp350.000",
    poster:
      "https://i.pinimg.com/1200x/2c/05/15/2c0515823062b770b1f826c7926635c7.jpg",
    tag: "LOCAL",
  },
  {
    id: "20",
    title: "Pagi-Pagi Ambyar",
    artist: "Bunga Reyza (Mingse) & Akbar",
    category: "Local",
    dateStart: "2027-02-13",
    dateEnd: "2027-02-13",
    venueId: "gbk",
    location: VENUES.gbk,
    price: "Rp250.000",
    poster:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRLWkfk0kdBwzsSYKI-MoRk1ye9gQCOLbKdw6qbvn6Z2DBs4nxKR_StEE1&s=10",
    tag: "LOCAL",
  },
];

/* ---------- Small components ---------- */

function TagPill({ label }: { label: string }) {
  const hot = label === "HOT";

  return (
    <View style={[styles.tag, hot ? styles.tagHot : styles.tagGold]}>
      {hot && <Flame size={11} color={T.coral} />}
      <Text style={[styles.tagText, { color: hot ? T.coral : T.gold }]}>
        {label}
      </Text>
    </View>
  );
}

function HeroCard({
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
        styles.hero,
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
          "rgba(10,10,13,0)",
          "rgba(10,10,13,0.45)",
          "rgba(10,10,13,0.97)",
        ]}
        locations={[0.2, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.heroBody}>
        <Text style={styles.heroArtist} numberOfLines={1}>
          {event.artist}
        </Text>

        <Text style={styles.heroTitle} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.metaRow}>
          <CalendarDays size={13} color={T.sub} />
          <Text style={styles.heroMeta} numberOfLines={1}>
            {formatEventDate(event.dateStart, event.dateEnd)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <MapPin size={13} color={T.sub} />
          <Text style={styles.heroMeta} numberOfLines={1}>
            {event.location}
          </Text>
        </View>

        <View style={styles.heroFooter}>
          <View>
            <Text style={styles.priceLabel}>From</Text>
            <Text style={styles.heroPrice}>{event.price}</Text>
          </View>

          <View style={styles.heroCta}>
            <Text style={styles.heroCtaText}>View</Text>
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
        styles.card,
        { width },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.poster}>
        <Image
          source={{ uri: event.poster }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        <LinearGradient
          colors={["rgba(10,10,13,0)", "rgba(10,10,13,0.85)"]}
          style={styles.posterFade}
        />
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardArtist} numberOfLines={1}>
          {event.artist}
        </Text>

        <Text style={styles.cardTitle} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={[styles.metaRow, { marginTop: 6 }]}>
          <CalendarDays size={12} color={T.muted} />
          <Text style={styles.cardMeta} numberOfLines={1}>
            {formatEventDate(event.dateStart, event.dateEnd)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <MapPin size={12} color={T.muted} />
          <Text style={styles.cardMeta} numberOfLines={1}>
            {event.location}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.cardPrice}>{event.price}</Text>

          <View style={styles.addBtn}>
            <ArrowUpRight size={14} color={T.gold} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

/* ---------- Screen ---------- */

export default function ExploreScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [heroIndex, setHeroIndex] = useState(0);

  const trimmed = search.trim();
  const query = trimmed.toLowerCase();
  const isSearching = keyboardVisible || query.length > 0;

  const cardWidth = Math.floor((width - PAD * 2 - GAP) / 2);
  const heroWidth = Math.round(width * HERO_RATIO);
  const snapInterval = heroWidth + GAP;

  const filteredEvents = useMemo(
    () =>
      events.filter((event) => {
        const matchesCategory =
          isSearching ||
          selectedCategory === "All" ||
          event.category === selectedCategory;

        const matchesQuery =
          !query ||
          [event.title, event.artist, event.location].some((value) =>
            value.toLowerCase().includes(query)
          );

        return matchesCategory && matchesQuery;
      }),
    [query, selectedCategory, isSearching]
  );

  const heroEvents = useMemo(() => {
    const pool = events.filter(
      (event) =>
        selectedCategory === "All" ||
        event.category === selectedCategory
    );

    const hot = pool.filter((event) =>
      HOT_TAGS.includes(event.tag)
    );

    return (hot.length > 0 ? hot : pool).slice(0, 5);
  }, [selectedCategory]);

  const activeHero = Math.min(
    heroIndex,
    Math.max(heroEvents.length - 1, 0)
  );

  const showHistory =
    keyboardVisible && (query.length === 0 || filteredEvents.length === 0);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const saved = await AsyncStorage.getItem(HISTORY_KEY);

        if (!saved) return;

        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setSearchHistory(
            parsed.filter(
              (item): item is string => typeof item === "string"
            )
          );
        }
      } catch (error) {
        console.log("Failed to load search history:", error);
      }
    };

    void loadHistory();

    const showListener = Keyboard.addListener(
      "keyboardDidShow",
      () => setKeyboardVisible(true)
    );

    const hideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => setKeyboardVisible(false)
    );

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  const persistHistory = async (next: string[]) => {
    setSearchHistory(next);

    try {
      await AsyncStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(next)
      );
    } catch (error) {
      console.log("Failed to save search history:", error);
    }
  };

  const saveSearch = () => {
    if (!trimmed) return;

    void persistHistory(
      [
        trimmed,
        ...searchHistory.filter(
          (item) => item.toLowerCase() !== query
        ),
      ].slice(0, MAX_HISTORY)
    );
  };

  const cancelSearch = () => {
    Keyboard.dismiss();
    setSearch("");
    setKeyboardVisible(false);
  };

  const selectCategory = (category: Category) => {
    setSelectedCategory(category);
    setHeroIndex(0);
  };

  const resetFilters = () => {
    setSearch("");
    selectCategory("All");
  };

  const openConcertDetail = (event: EventItem) => {
    router.push({
      pathname: "/concert/[id]",
      params: { ...event },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Explore</Text>
            <Text style={styles.subtitle}>
              Find your next live moment
            </Text>
          </View>

          <Pressable style={styles.iconBtn} hitSlop={8}>
            <Bell size={18} color={T.text} />
          </Pressable>
        </View>

        {/* SEARCH */}

        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              keyboardVisible && styles.searchBoxFocus,
            ]}
          >
            <Search
              size={18}
              color={keyboardVisible ? T.gold : T.muted}
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              onFocus={() => setKeyboardVisible(true)}
              onSubmitEditing={() => {
                saveSearch();
                Keyboard.dismiss();
              }}
              placeholder="Search artists, concerts, venues"
              placeholderTextColor={T.muted}
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
              selectionColor={T.gold}
            />

            {search.length > 0 && (
              <Pressable
                onPress={() => setSearch("")}
                hitSlop={10}
                style={styles.clearBtn}
              >
                <X size={12} color={T.ink} />
              </Pressable>
            )}
          </View>

          {keyboardVisible ? (
            <Pressable
              onPress={cancelSearch}
              hitSlop={8}
              style={styles.cancelBtn}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.filterBtn} hitSlop={6}>
              <SlidersHorizontal size={18} color={T.gold} />
            </Pressable>
          )}
        </View>

        {/* SEARCH HISTORY + TRENDING */}

        {showHistory && (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>
                {query ? "Previous searches" : "Recent searches"}
              </Text>

              {!query && searchHistory.length > 0 && (
                <Pressable
                  onPress={() => void persistHistory([])}
                  hitSlop={8}
                >
                  <Text style={styles.link}>Clear all</Text>
                </Pressable>
              )}
            </View>

            {query.length > 0 && filteredEvents.length === 0 && (
              <Text
                style={[
                  styles.hint,
                  styles.inset,
                  { marginBottom: 10 },
                ]}
              >
                No events match "{trimmed}". Try one of these instead.
              </Text>
            )}

            {searchHistory.length > 0 ? (
              <View style={styles.inset}>
                {searchHistory.map((item, index) => (
                  <View
                    key={`${item}-${index}`}
                    style={styles.historyRow}
                  >
                    <Pressable
                      style={styles.historyMain}
                      onPress={() => setSearch(item)}
                    >
                      <Clock3 size={15} color={T.muted} />
                      <Text
                        style={styles.historyText}
                        numberOfLines={1}
                      >
                        {item}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        void persistHistory(
                          searchHistory.filter(
                            (value) => value !== item
                          )
                        )
                      }
                      hitSlop={10}
                    >
                      <X size={16} color={T.muted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={[styles.hint, styles.inset]}>
                Your recent searches will appear here.
              </Text>
            )}

            {!query && (
              <>
                <View
                  style={[
                    styles.sectionHead,
                    { marginTop: 26 },
                  ]}
                >
                  <Text style={styles.sectionTitle}>
                    Trending now
                  </Text>
                </View>

                <View style={[styles.chipWrap, styles.inset]}>
                  {TRENDING_SEARCHES.map((term) => (
                    <Pressable
                      key={term}
                      onPress={() => setSearch(term)}
                      style={styles.chip}
                    >
                      <TrendingUp size={13} color={T.gold} />
                      <Text style={styles.chipText}>{term}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        {/* CATEGORY TABS */}

        {!isSearching && (
          <View style={styles.tabsWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabs}
            >
              {CATEGORIES.map(({ key, icon: Icon }) => {
                const active = selectedCategory === key;

                return (
                  <Pressable
                    key={key}
                    onPress={() => selectCategory(key)}
                    style={styles.tab}
                    hitSlop={6}
                  >
                    <Icon
                      size={15}
                      color={active ? T.gold : T.muted}
                    />

                    <Text
                      style={[
                        styles.tabText,
                        active && styles.tabTextActive,
                      ]}
                    >
                      {key}
                    </Text>

                    {active && (
                      <View style={styles.tabIndicator} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* FEATURED CAROUSEL */}

        {!isSearching && heroEvents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <View>
                <Text style={styles.sectionTitle}>Featured</Text>
                <Text style={styles.subtitle}>
                  Hot tickets right now
                </Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={snapInterval}
              decelerationRate="fast"
              onMomentumScrollEnd={(e) =>
                setHeroIndex(
                  Math.round(
                    e.nativeEvent.contentOffset.x / snapInterval
                  )
                )
              }
              contentContainerStyle={styles.heroList}
            >
              {heroEvents.map((event) => (
                <HeroCard
                  key={event.id}
                  event={event}
                  width={heroWidth}
                  onPress={() => openConcertDetail(event)}
                />
              ))}
            </ScrollView>

            <View style={styles.dots}>
              {heroEvents.map((event, index) => (
                <View
                  key={event.id}
                  style={[
                    styles.dot,
                    index === activeHero && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          </View>
        )}

        {/* EVENT GRID */}

        {!showHistory && (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <View>
                <Text style={styles.sectionTitle}>
                  Discover events
                </Text>
              </View>

              <View style={styles.countPill}>
                <Text style={styles.countText}>
                  {filteredEvents.length} events
                </Text>
              </View>
            </View>

            {filteredEvents.length > 0 ? (
              <View style={styles.grid}>
                {filteredEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    width={cardWidth}
                    onPress={() => openConcertDetail(event)}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Music2 size={24} color={T.gold} />
                </View>

                <Text style={styles.emptyTitle}>
                  No events found
                </Text>

                <Text style={styles.emptyDesc}>
                  Try another artist, venue, or category.
                </Text>

                <Pressable
                  onPress={resetFilters}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.primaryBtnText}>
                    Reset filters
                  </Text>
                </Pressable>
              </View>
            )}

            <Text style={styles.disclaimer}>
              Event dates and prices are sample data for KlikkPas 2027.
              Poster images are temporary placeholders.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: T.bg,
  },

  scroll: {
    paddingTop: 24,
    paddingBottom: 120,
  },

  inset: {
    paddingHorizontal: PAD,
  },

  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },

  /* Header */

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PAD,
    marginBottom: 22,
  },

  title: {
    color: T.text,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.9,
  },

  subtitle: {
    color: T.muted,
    fontSize: 13,
    marginTop: 4,
  },

  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Search */

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: PAD,
    marginBottom: 24,
  },

  searchBox: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
  },

  searchBoxFocus: {
    borderColor: T.goldLine,
    backgroundColor: T.raised,
  },

  searchInput: {
    flex: 1,
    color: T.text,
    fontSize: 14,
    paddingVertical: 0,
  },

  clearBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: T.gold,
    alignItems: "center",
    justifyContent: "center",
  },

  filterBtn: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.goldLine,
    alignItems: "center",
    justifyContent: "center",
  },

  cancelBtn: {
    height: 50,
    justifyContent: "center",
  },

  cancelText: {
    color: T.gold,
    fontSize: 14,
    fontWeight: "600",
  },

  /* Shared section */

  section: {
    marginBottom: 30,
  },

  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: PAD,
    marginBottom: 14,
  },

  sectionTitle: {
    color: T.text,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },

  link: {
    color: T.gold,
    fontSize: 13,
    fontWeight: "600",
  },

  hint: {
    color: T.muted,
    fontSize: 13,
    lineHeight: 19,
  },

  /* History + trending */

  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: T.line,
  },

  historyMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  historyText: {
    color: T.sub,
    fontSize: 14,
    flex: 1,
  },

  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 17,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
  },

  chipText: {
    color: T.sub,
    fontSize: 13,
    fontWeight: "500",
  },

  /* Category tabs */

  tabsWrap: {
    borderBottomWidth: 1,
    borderBottomColor: T.line,
    marginBottom: 26,
  },

  tabs: {
    paddingHorizontal: PAD,
    gap: 24,
  },

  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 12,
  },

  tabText: {
    color: T.muted,
    fontSize: 14,
    fontWeight: "600",
  },

  tabTextActive: {
    color: T.text,
  },

  tabIndicator: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -1,
    height: 2,
    borderRadius: 2,
    backgroundColor: T.gold,
  },

  /* Hero carousel */

  heroList: {
    paddingHorizontal: PAD,
    gap: GAP,
  },

  hero: {
    height: 340,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.goldLine,
  },

  heroBody: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 18,
  },

  heroArtist: {
    color: T.gold,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 29,
  },

  heroMeta: {
    color: T.sub,
    fontSize: 12,
    flex: 1,
  },

  heroFooter: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 16,
  },

  heroPrice: {
    color: T.text,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 2,
  },

  heroCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: T.gold,
  },

  heroCtaText: {
    color: T.ink,
    fontSize: 14,
    fontWeight: "700",
  },

  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  dotActive: {
    width: 20,
    backgroundColor: T.gold,
  },

  /* Tags & meta */

  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 24,
    paddingHorizontal: 9,
    borderRadius: 8,
    borderWidth: 1,
  },

  tagGold: {
    backgroundColor: "rgba(15,12,6,0.72)",
    borderColor: T.goldLine,
  },

  tagHot: {
    backgroundColor: "rgba(15,12,6,0.72)",
    borderColor: "rgba(255,107,91,0.45)",
  },

  tagText: {
    fontSize: 11,
    fontWeight: "700",
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 7,
  },

  priceLabel: {
    color: T.muted,
    fontSize: 12,
  },

  /* Event grid */

  countPill: {
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  countText: {
    color: T.sub,
    fontSize: 12,
    fontWeight: "600",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    paddingHorizontal: PAD,
  },

  card: {},

  poster: {
    aspectRatio: 4 / 5,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
  },

  posterFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "45%",
  },

  cardBody: {
    paddingTop: 12,
    paddingHorizontal: 2,
  },

  cardArtist: {
    color: T.gold,
    fontSize: 12,
    fontWeight: "700",
  },

  cardTitle: {
    color: T.text,
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
    marginTop: 3,
    minHeight: 40,
  },

  cardMeta: {
    color: T.muted,
    fontSize: 12,
    flex: 1,
  },

  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },

  cardPrice: {
    color: T.text,
    fontSize: 14,
    fontWeight: "800",
  },

  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Empty state */

  empty: {
    alignItems: "center",
    marginHorizontal: PAD,
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
  },

  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    color: T.text,
    fontSize: 16,
    fontWeight: "700",
  },

  emptyDesc: {
    color: T.muted,
    fontSize: 13,
    marginTop: 6,
    textAlign: "center",
  },

  primaryBtn: {
    marginTop: 18,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: T.gold,
    justifyContent: "center",
  },

  primaryBtnText: {
    color: T.ink,
    fontSize: 14,
    fontWeight: "700",
  },

  disclaimer: {
    color: T.muted,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 28,
    paddingHorizontal: 40,
  },
});