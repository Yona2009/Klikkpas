import { useCallback, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ArrowUpRight,
  CalendarDays,
  History,
  MapPin,
  Sparkles,
  Ticket,
  X,
  type LucideIcon,
} from "lucide-react-native";
import QRCode from "react-native-qrcode-svg";
import { LinearGradient } from "expo-linear-gradient";

import { COLORS } from "../../constants";
import { getTickets, type StoredTicket } from "../../utils/ticketStorage";

type TicketTab = "upcoming" | "past";

const PAD = 20;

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
};

const TABS: { key: TicketTab; label: string; icon: LucideIcon }[] = [
  { key: "upcoming", label: "Upcoming", icon: CalendarDays },
  { key: "past", label: "Past events", icon: History },
];

const getQrValue = (ticket: StoredTicket) =>
  ticket.qrCode || `KLIKKPAS|LEGACY|${ticket.id}`;

/* ---------- Small components ---------- */

function SummaryStat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
}) {
  return (
    <View style={styles.stat}>
      <View style={styles.statIcon}>
        <Icon size={16} color={T.gold} />
      </View>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

function TicketCard({
  ticket,
  onEnlarge,
}: {
  ticket: StoredTicket;
  onEnlarge: () => void;
}) {
  const upcoming = ticket.status === "upcoming";

  return (
    <View style={styles.ticket}>
      {/* Event */}
      <View style={styles.ticketTop}>
        {ticket.poster ? (
          <Image source={{ uri: ticket.poster }} style={styles.poster} />
        ) : (
          <View style={[styles.poster, styles.posterFallback]}>
            <Ticket size={22} color={T.gold} />
          </View>
        )}

        <View style={styles.ticketInfo}>
          <View style={[styles.statusPill, !upcoming && styles.statusPillPast]}>
            <View style={[styles.statusDot, !upcoming && styles.statusDotPast]} />
            <Text style={[styles.statusText, !upcoming && styles.statusTextPast]}>
              {upcoming ? "Upcoming" : "Completed"}
            </Text>
          </View>

          <Text style={styles.ticketArtist} numberOfLines={1}>
            {ticket.artist}
          </Text>
          <Text style={styles.ticketTitle} numberOfLines={2}>
            {ticket.title}
          </Text>

          <View style={styles.metaRow}>
            <CalendarDays size={12} color={T.gold} />
            <Text style={styles.metaText} numberOfLines={1}>
              {ticket.date}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <MapPin size={12} color={T.gold} />
            <Text style={styles.metaText} numberOfLines={1}>
              {ticket.location}
            </Text>
          </View>
        </View>
      </View>

      {/* Perforation: the ticket's tear line */}
      <View style={styles.perforation}>
        <View style={[styles.notch, styles.notchLeft]} />
        <View style={styles.perfLine} />
        <View style={[styles.notch, styles.notchRight]} />
      </View>

      {/* Stub */}
      <View style={styles.stub}>
        <View style={styles.stubInfo}>
  <Text style={styles.stubLabel}>Ticket price</Text>
  <Text style={styles.stubPrice}>{ticket.price}</Text>

  <Text style={[styles.stubLabel, { marginTop: 8 }]}>
    Ticket category
  </Text>
  <Text style={styles.stubId}>
    {ticket.ticketCategory || "Regular"}
  </Text>

  <Text style={[styles.stubLabel, { marginTop: 8 }]}>Ticket ID</Text>
  <Text style={styles.stubId} numberOfLines={1}>
    {ticket.id}
  </Text>
</View>

        <Pressable
          onPress={onEnlarge}
          style={({ pressed }) => [styles.qrBox, pressed && styles.pressed]}
        >
          <QRCode
            value={getQrValue(ticket)}
            size={96}
            color="#08080B"
            backgroundColor="#FFFFFF"
            quietZone={4}
          />
        </Pressable>
      </View>
      <Text style={styles.stubHint}>Tap the QR code to enlarge</Text>
    </View>
  );
}

function EmptyState({
  isUpcoming,
  onExplore,
}: {
  isUpcoming: boolean;
  onExplore: () => void;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ticket size={26} color={T.gold} />
      </View>
      <Text style={styles.emptyTitle}>
        {isUpcoming ? "No upcoming tickets" : "No past events yet"}
      </Text>
      <Text style={styles.emptyDesc}>
        {isUpcoming
          ? "Find a concert you love and your tickets will appear here."
          : "Concerts you attend will be saved here."}
      </Text>

      {isUpcoming && (
        <Pressable
          onPress={onExplore}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <Text style={styles.primaryBtnText}>Explore events</Text>
          <ArrowUpRight size={16} color={T.ink} />
        </Pressable>
      )}
    </View>
  );
}

/* ---------- Screen ---------- */

export default function TicketsScreen() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TicketTab>("upcoming");
  const [tickets, setTickets] = useState<StoredTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<StoredTicket | null>(null);

  const loadTickets = useCallback(async () => {
    const savedTickets = await getTickets();
    setTickets(savedTickets);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadTickets();
    }, [loadTickets])
  );

  const upcomingTickets = tickets.filter((ticket) => ticket.status === "upcoming");
  const pastTickets = tickets.filter((ticket) => ticket.status === "past");

  const isUpcoming = activeTab === "upcoming";
  const visibleTickets = isUpcoming ? upcomingTickets : pastTickets;

  const closeQrModal = () => setSelectedTicket(null);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>My Tickets</Text>
            <Text style={styles.subtitle}>Your concert experiences, in one place</Text>
          </View>
          <View style={styles.iconBtn}>
            <Ticket size={18} color={T.gold} />
          </View>
        </View>

        {/* Summary */}
        <LinearGradient
          colors={["#2A2317", "#16140E", "#101015"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summary}
        >
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>Total tickets</Text>
              <Text style={styles.summaryNumber}>{tickets.length}</Text>
            </View>
            <View style={styles.summaryIcon}>
              <Ticket size={22} color={T.gold} />
            </View>
          </View>

          <View style={styles.summaryRow}>
            <SummaryStat icon={CalendarDays} label="Upcoming" value={upcomingTickets.length} />
            <SummaryStat icon={History} label="Past events" value={pastTickets.length} />
          </View>
        </LinearGradient>

        {/* Tabs */}
        <View style={styles.tabsWrap}>
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            const count = key === "upcoming" ? upcomingTickets.length : pastTickets.length;

            return (
              <Pressable
                key={key}
                onPress={() => setActiveTab(key)}
                style={styles.tab}
                hitSlop={6}
              >
                <Icon size={15} color={active ? T.gold : T.muted} />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
                <View style={[styles.countPill, active && styles.countPillActive]}>
                  <Text style={[styles.countText, active && styles.countTextActive]}>
                    {count}
                  </Text>
                </View>
                {active && <View style={styles.tabIndicator} />}
              </Pressable>
            );
          })}
        </View>

        {/* List or empty state */}
        {visibleTickets.length > 0 ? (
          <View style={styles.list}>
            {visibleTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onEnlarge={() => setSelectedTicket(ticket)}
              />
            ))}
          </View>
        ) : (
          <EmptyState
            isUpcoming={isUpcoming}
            onExplore={() => router.push("/(tabs)/explore")}
          />
        )}

        {/* Info */}
        <View style={styles.info}>
          <View style={styles.infoIcon}>
            <Sparkles size={16} color={T.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>Your tickets, always ready</Text>
            <Text style={styles.infoDesc}>
              Each ticket has its own QR code saved on this device. Online ticket
              verification will be available when the backend is connected.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* QR modal */}
      <Modal
        visible={selectedTicket !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeQrModal}
      >
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeQrModal} />

          {selectedTicket && (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Your ticket</Text>
                <Pressable onPress={closeQrModal} hitSlop={8} style={styles.iconBtn}>
                  <X size={18} color={T.text} />
                </Pressable>
              </View>

              <Text style={styles.modalEvent} numberOfLines={2}>
                {selectedTicket.title}
              </Text>
              <Text style={styles.modalArtist}>{selectedTicket.artist}</Text>

              <View style={styles.modalQr}>
                <QRCode
                  value={getQrValue(selectedTicket)}
                  size={220}
                  color="#08080B"
                  backgroundColor="#FFFFFF"
                  quietZone={12}
                />
              </View>

              <Text style={styles.modalHint}>
                Present this QR code when your ticket is ready for verification.
              </Text>

              <View style={styles.modalIdRow}>
                <Text style={styles.stubLabel}>Ticket ID</Text>
                <Text style={styles.modalId}>{selectedTicket.id}</Text>
              </View>

              <Pressable
                onPress={closeQrModal}
                style={({ pressed }) => [styles.primaryBtn, styles.modalBtn, pressed && styles.pressed]}
              >
                <Text style={styles.primaryBtnText}>Close</Text>
              </Pressable>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: T.bg },
  scroll: { paddingTop: 24, paddingBottom: 120, paddingHorizontal: PAD },
  pressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  title: { color: T.text, fontSize: 30, fontWeight: "800", letterSpacing: -0.9 },
  subtitle: { color: T.muted, fontSize: 13, marginTop: 4 },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Summary */
  summary: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: T.goldLine,
    marginBottom: 26,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryLabel: { color: "#BBAE8A", fontSize: 13, fontWeight: "600" },
  summaryNumber: {
    color: "#F5D77A",
    fontSize: 44,
    fontWeight: "800",
    letterSpacing: -1.2,
    marginTop: 4,
  },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.goldLine,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  stat: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { color: T.text, fontSize: 18, fontWeight: "800" },
  statLabel: { color: T.sub, fontSize: 11, marginTop: 1 },

  /* Tabs */
  tabsWrap: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: T.line,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 13,
  },
  tabText: { color: T.muted, fontSize: 14, fontWeight: "600" },
  tabTextActive: { color: T.text },
  tabIndicator: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -1,
    height: 2,
    borderRadius: 2,
    backgroundColor: T.gold,
  },
  countPill: {
    minWidth: 22,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 7,
    backgroundColor: T.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  countPillActive: { backgroundColor: T.goldSoft },
  countText: { color: T.muted, fontSize: 11, fontWeight: "700" },
  countTextActive: { color: T.gold },

  /* Ticket */
  list: { gap: 16 },
  ticket: {
    backgroundColor: T.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: T.line,
    paddingBottom: 14,
  },
  ticketTop: { flexDirection: "row", padding: 16, gap: 14 },
  poster: {
    width: 84,
    height: 112,
    borderRadius: 14,
    backgroundColor: T.raised,
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: T.goldLine,
    backgroundColor: T.goldSoft,
  },
  ticketInfo: { flex: 1, justifyContent: "center" },
  statusPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 22,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: T.goldSoft,
    marginBottom: 8,
  },
  statusPillPast: { backgroundColor: "rgba(255,255,255,0.06)" },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: T.gold },
  statusDotPast: { backgroundColor: T.muted },
  statusText: { color: T.gold, fontSize: 11, fontWeight: "700" },
  statusTextPast: { color: T.sub },
  ticketArtist: { color: T.gold, fontSize: 12, fontWeight: "700" },
  ticketTitle: {
    color: T.text,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 21,
    marginTop: 3,
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  metaText: { color: T.sub, fontSize: 12, flex: 1 },

  /* Tear line with notches */
  perforation: {
    height: 22,
    flexDirection: "row",
    alignItems: "center",
  },
  perfLine: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: T.line,
    borderStyle: "dashed",
    marginHorizontal: 16,
  },
  notch: {
    position: "absolute",
    top: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: T.bg,
  },
  notchLeft: { left: -11 },
  notchRight: { right: -11 },

  /* Stub */
  stub: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  stubInfo: { flex: 1, paddingRight: 12 },
  stubLabel: { color: T.muted, fontSize: 11 },
  stubPrice: { color: T.gold, fontSize: 17, fontWeight: "800", marginTop: 2 },
  stubId: { color: T.sub, fontSize: 12, fontWeight: "600", marginTop: 2 },
  qrBox: {
    backgroundColor: "#FFFFFF",
    padding: 6,
    borderRadius: 12,
  },
  stubHint: {
    color: T.gold,
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 12,
  },

  /* Empty state */
  empty: {
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 22,
    borderRadius: 22,
    backgroundColor: T.surface,
    borderWidth: 1,
    borderColor: T.line,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.goldLine,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: { color: T.text, fontSize: 17, fontWeight: "800" },
  emptyDesc: {
    color: T.sub,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },
  primaryBtn: {
    height: 46,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: T.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
  },
  primaryBtnText: { color: T.ink, fontSize: 14, fontWeight: "700" },

  /* Info */
  info: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    marginTop: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: T.line,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  infoTitle: { color: T.text, fontSize: 13, fontWeight: "700" },
  infoDesc: { color: T.sub, fontSize: 12, lineHeight: 18, marginTop: 4 },

  /* QR modal */
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#15151C",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: T.goldLine,
    padding: 22,
    alignItems: "center",
  },
  modalHeader: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: { color: T.text, fontSize: 20, fontWeight: "800" },
  modalEvent: {
    color: T.text,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 20,
  },
  modalArtist: { color: T.gold, fontSize: 13, fontWeight: "600", marginTop: 4 },
  modalQr: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 18,
    marginTop: 20,
  },
  modalHint: {
    color: T.sub,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 16,
  },
  modalIdRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: T.line,
  },
  modalId: { color: T.text, fontSize: 12, fontWeight: "700" },
  modalBtn: { width: "100%", marginTop: 18 },
});