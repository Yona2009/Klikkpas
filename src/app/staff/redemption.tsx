
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Search,
  Ticket,
  ShieldCheck,
  Sparkles,
  UserRound,
  XCircle,
} from "lucide-react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  checkInTicket,
  findTicketByCode,
  recordScanHistory,
  type TicketLookupResult,
  type StoredTicket,
} from "../../utils/ticketStorage";

const T = {
  background: "#050507",
  surface: "rgba(255,255,255,0.045)",
  surfaceLight: "rgba(255,255,255,0.065)",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  goldSoft: "rgba(214,180,106,0.12)",
  border: "rgba(255,255,255,0.085)",
  borderGold: "rgba(214,180,106,0.25)",
  text: "#F5F1E8",
  secondary: "#B6B0A4",
  muted: "#77736B",
  success: "#65C995",
  danger: "#D98282",
};

function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: object;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 550,
      delay,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [delay, progress]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [15, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

function GlassCard({
  children,
  style,
  radius = 18,
}: {
  children: ReactNode;
  style?: object;
  radius?: number;
}) {
  return (
    <View style={[styles.glassWrapper, { borderRadius: radius }, style]}>
      <BlurView
        intensity={24}
        tint="dark"
        style={[styles.glassBlur, { borderRadius: radius }]}
      >
        <LinearGradient
          colors={[
            "rgba(255,255,255,0.075)",
            "rgba(255,255,255,0.025)",
            "rgba(255,255,255,0.015)",
          ]}
          locations={[0, 0.45, 1]}
          style={[styles.glassGradient, { borderRadius: radius }]}
        >
          {children}
        </LinearGradient>
      </BlurView>
    </View>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionDescription}>{subtitle}</Text>
    </View>
  );
}

export default function RedemptionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [bookingCode, setBookingCode] = useState("");
  const [lookup, setLookup] = useState<TicketLookupResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);

  const saveRedemptionHistory = async (
    code: string,
    status: "Valid" | "Invalid" | "Already Used",
    ticket?: StoredTicket
  ) => {
    try {
      await recordScanHistory({
        code,
        status,
        event: ticket?.title || "Unknown Event",
        category: ticket?.ticketCategory || ticket?.category || "-",
        gate: "-",
      });
    } catch (error) {
      console.error("Failed to save redemption history:", error);
    }
  };

  const handleSearch = async () => {
    const code = bookingCode.trim();

    if (!code) {
      Alert.alert(
        "Missing Booking Code",
        "Please enter a booking code."
      );
      return;
    }

    setIsSearching(true);
    setLookup(null);

    try {
      const result = await findTicketByCode(code);
      setLookup(result);

      if (result.status === "not_found") {
        await saveRedemptionHistory(code, "Invalid");
      } else if (result.status === "already_checked_in") {
        await saveRedemptionHistory(
          code,
          "Already Used",
          result.ticket
        );
      } else {
        await saveRedemptionHistory(
          code,
          "Valid",
          result.ticket
        );
      }
    } catch (error) {
      console.error("Ticket search failed:", error);

      Alert.alert(
        "Search Failed",
        "Unable to search for this ticket. Please try again."
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleRedeem = () => {
    if (!lookup || lookup.status !== "ready") return;

    Alert.alert(
      "Confirm Redemption",
      `Are you sure you want to redeem the ticket for ${lookup.ticket.title}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: async () => {
            setIsRedeeming(true);

            try {
              const result = await checkInTicket(
                lookup.ticket.id,
                "Staff"
              );

              if (result.status === "success") {
                setLookup({
                  status: "already_checked_in",
                  ticket: result.ticket,
                });

                Alert.alert(
                  "Redemption Successful",
                  "The ticket has been successfully redeemed."
                );
                return;
              }

              if (result.status === "already_checked_in") {
                setLookup({
                  status: "already_checked_in",
                  ticket: result.ticket,
                });

                await saveRedemptionHistory(
                  lookup.ticket.id,
                  "Already Used",
                  result.ticket
                );

                Alert.alert(
                  "Already Redeemed",
                  "This ticket has already been checked in."
                );
                return;
              }

              await saveRedemptionHistory(
                lookup.ticket.id,
                "Invalid",
                lookup.ticket
              );

              Alert.alert(
                "Ticket Not Found",
                "This ticket could not be found. Please search again."
              );

              setLookup({ status: "not_found" });
            } catch (error) {
              console.error("Ticket redemption failed:", error);

              Alert.alert(
                "Redemption Failed",
                "Unable to redeem this ticket. Please try again."
              );
            } finally {
              setIsRedeeming(false);
            }
          },
        },
      ]
    );
  };

  const handleCodeChange = (value: string) => {
    setBookingCode(value);
    setLookup(null);
  };

  const ticket =
    lookup?.status === "ready" ||
    lookup?.status === "already_checked_in"
      ? lookup.ticket
      : null;

  const isRedeemed = lookup?.status === "already_checked_in";

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          onPress={() => router.back()}
        >
          <ArrowLeft size={19} color={T.text} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Ticket Redemption</Text>
          <Text style={styles.headerSubtitle}>
            Voucher exchange management
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <ClipboardCheck size={20} color={T.gold} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 115 + insets.bottom },
        ]}
      >
        <Reveal delay={50}>
          <View style={styles.demoBanner}>
            <LinearGradient
              colors={[
                "rgba(214,180,106,0.17)",
                "rgba(214,180,106,0.035)",
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.demoGradient}
            >
              <View style={styles.demoIcon}>
                <ShieldCheck size={17} color={T.gold} />
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.demoTitleRow}>
                  <Text style={styles.demoTitle}>Local Validation</Text>
                  <View style={styles.previewBadge}>
                    <Text style={styles.previewBadgeText}>PREVIEW</Text>
                  </View>
                </View>

                <Text style={styles.demoDescription}>
                  Redemption uses tickets stored on this device.
                </Text>
              </View>

              <Sparkles size={16} color={T.gold} />
            </LinearGradient>
          </View>
        </Reveal>

        <Reveal delay={100}>
          <SectionHeading
            title="Booking Verification"
            subtitle="Enter the customer's Ticket ID or QR Code to find their ticket."
          />
        </Reveal>

        <Reveal delay={150}>
          <GlassCard style={styles.searchCard}>
            <View style={styles.inputLabelRow}>
              <Ticket size={14} color={T.gold} />
              <Text style={styles.inputLabel}>TICKET IDENTIFIER</Text>
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Enter Ticket ID or QR Code"
                placeholderTextColor={T.muted}
                value={bookingCode}
                onChangeText={handleCodeChange}
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!isSearching && !isRedeeming}
                returnKeyType="search"
                onSubmitEditing={handleSearch}
              />

              {bookingCode.length > 0 && (
                <Pressable
                  onPress={() => handleCodeChange("")}
                  hitSlop={10}
                >
                  <Text style={styles.clearText}>CLEAR</Text>
                </Pressable>
              )}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.searchButton,
                pressed && styles.pressed,
                (isSearching || isRedeeming) && styles.disabledButton,
              ]}
              onPress={handleSearch}
              disabled={isSearching || isRedeeming}
            >
              <LinearGradient
                colors={["#F2D99A", "#D6B46A", "#B89143"]}
                style={styles.searchGradient}
              >
                {isSearching ? (
                  <ActivityIndicator color={T.background} />
                ) : (
                  <>
                    <Search size={17} color={T.background} />
                    <Text style={styles.searchButtonText}>
                      Find Booking
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </GlassCard>
        </Reveal>

        {lookup !== null && (
          <View style={styles.resultSection}>
            <Reveal delay={50}>
              <SectionHeading
                title="Booking Details"
                subtitle="Ticket verification result"
              />
            </Reveal>

            {ticket ? (
              <Reveal delay={100}>
                <GlassCard style={styles.ticketCard}>
                  <View style={styles.ticketAccent}>
                    <LinearGradient
                      colors={[T.goldLight, T.gold, "#A77C35"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{ flex: 1 }}
                    />
                  </View>

                  <View style={styles.ticketHeader}>
                    <View style={styles.eventInfo}>
                      <Text style={styles.eventLabel}>EVENT</Text>
                      <Text style={styles.eventName}>
                        {ticket.title}
                      </Text>
                      <Text style={styles.artistName}>
                        {ticket.artist}
                      </Text>
                    </View>

                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>
                        {ticket.ticketCategory ||
                          ticket.category ||
                          "Regular"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.detailRow}>
                    <View style={styles.detailIcon}>
                      <Ticket size={15} color={T.gold} />
                    </View>
                    <View style={styles.detailContent}>
                      <Text style={styles.detailLabel}>TICKET ID</Text>
                      <Text style={styles.detailValue}>{ticket.id}</Text>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <View style={styles.detailIcon}>
                      <CalendarDays size={15} color={T.gold} />
                    </View>
                    <View style={styles.detailContent}>
                      <Text style={styles.detailLabel}>EVENT DATE</Text>
                      <Text style={styles.detailValue}>
                        {ticket.date || "Date not available"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <View style={styles.detailIcon}>
                      <MapPin size={15} color={T.gold} />
                    </View>
                    <View style={styles.detailContent}>
                      <Text style={styles.detailLabel}>LOCATION</Text>
                      <Text style={styles.detailValue}>
                        {ticket.location || "Location not available"}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusContainer,
                      isRedeemed && styles.redeemedStatusContainer,
                    ]}
                  >
                    {isRedeemed ? (
                      <XCircle size={18} color={T.secondary} />
                    ) : (
                      <CheckCircle2 size={18} color={T.success} />
                    )}

                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.statusTitle,
                          isRedeemed && styles.redeemedText,
                        ]}
                      >
                        {isRedeemed
                          ? "Ticket Already Redeemed"
                          : "Ticket Verified"}
                      </Text>
                      <Text style={styles.statusDescription}>
                        {isRedeemed
                          ? "This ticket has already been checked in."
                          : "Ready for redemption and entry validation."}
                      </Text>
                    </View>
                  </View>

                  {isRedeemed && (
                    <View style={styles.checkInDetails}>
                      <View style={styles.checkInHeading}>
                        <ShieldCheck size={14} color={T.gold} />
                        <Text style={styles.checkInHeadingText}>
                          CHECK-IN RECORD
                        </Text>
                      </View>

                      <Text style={styles.detailLabel}>CHECK-IN TIME</Text>
                      <Text style={styles.detailValue}>
                        {ticket.checkedInAt
                          ? new Date(ticket.checkedInAt).toLocaleString(
                              "id-ID"
                            )
                          : "Previously checked in"}
                      </Text>

                      <Text
                        style={[
                          styles.detailLabel,
                          styles.checkedInByLabel,
                        ]}
                      >
                        CHECKED IN BY
                      </Text>
                      <View style={styles.checkedInByRow}>
                        <UserRound size={14} color={T.gold} />
                        <Text style={styles.detailValue}>
                          {ticket.checkedInBy || "Staff"}
                        </Text>
                      </View>
                    </View>
                  )}

                  {!isRedeemed && (
                    <Pressable
                      style={({ pressed }) => [
                        styles.redeemButton,
                        pressed && styles.pressed,
                        isRedeeming && styles.disabledButton,
                      ]}
                      onPress={handleRedeem}
                      disabled={isRedeeming}
                    >
                      <LinearGradient
                        colors={["#F2D99A", "#D6B46A", "#B89143"]}
                        style={styles.redeemGradient}
                      >
                        {isRedeeming ? (
                          <ActivityIndicator color={T.background} />
                        ) : (
                          <>
                            <ClipboardCheck
                              size={17}
                              color={T.background}
                            />
                            <Text style={styles.redeemButtonText}>
                              Confirm Redemption
                            </Text>
                          </>
                        )}
                      </LinearGradient>
                    </Pressable>
                  )}
                </GlassCard>
              </Reveal>
            ) : (
              <Reveal delay={100}>
                <GlassCard style={styles.notFoundCard}>
                  <View style={styles.notFoundIcon}>
                    <Search size={23} color={T.danger} />
                  </View>

                  <Text style={styles.notFoundTitle}>
                    Booking Not Found
                  </Text>

                  <Text style={styles.notFoundDescription}>
                    No ticket matches the entered Ticket ID or QR Code.
                    Please check the code and try again.
                  </Text>
                </GlassCard>
              </Reveal>
            )}
          </View>
        )}

        <Reveal delay={lookup !== null ? 200 : 250}>
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <ShieldCheck size={17} color={T.gold} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>
                Important Information
              </Text>
              <Text style={styles.infoText}>
                Redeeming a ticket marks it as checked in. The same ticket
                cannot be redeemed again through Ticket Redemption or QR
                Scanner.
              </Text>
            </View>
          </View>
        </Reveal>

        <Text style={styles.footerText}>
          KLIKKPAS STAFF PORTAL · PREVIEW
        </Text>
        <Text style={styles.footerVersion}>TICKET REDEMPTION</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: T.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 12,
    backgroundColor: T.background,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: T.surfaceLight,
    borderWidth: 1,
    borderColor: T.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.985 }],
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: T.text,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    color: T.muted,
    fontSize: 10,
    marginTop: 4,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 5,
  },
  demoBanner: {
    borderRadius: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.borderGold,
    marginBottom: 26,
  },
  demoGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    gap: 11,
  },
  demoIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  demoTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  demoTitle: {
    color: T.goldLight,
    fontSize: 11,
    fontWeight: "800",
  },
  previewBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "rgba(214,180,106,0.13)",
  },
  previewBadgeText: {
    color: T.gold,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  demoDescription: {
    color: T.secondary,
    fontSize: 10,
    marginTop: 4,
  },
  sectionHeading: {
    marginBottom: 15,
  },
  sectionTitle: {
    color: T.text,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  sectionDescription: {
    color: T.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  glassWrapper: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.border,
    backgroundColor: T.surface,
  },
  glassBlur: {
    overflow: "hidden",
  },
  glassGradient: {
    padding: 17,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.025)",
  },
  searchCard: {
    marginBottom: 27,
    borderColor: T.borderGold,
  },
  inputLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  inputLabel: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  inputContainer: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 13,
    backgroundColor: "rgba(0,0,0,0.22)",
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: 12,
  },
  input: {
    flex: 1,
    color: T.text,
    fontSize: 12,
    paddingVertical: 13,
  },
  clearText: {
    color: T.gold,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  searchButton: {
    overflow: "hidden",
    borderRadius: 12,
    marginTop: 13,
  },
  searchGradient: {
    height: 49,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  searchButtonText: {
    color: T.background,
    fontSize: 11,
    fontWeight: "800",
  },
  disabledButton: {
    opacity: 0.6,
  },
  resultSection: {
    marginBottom: 25,
  },
  ticketCard: {
    padding: 0,
    borderColor: T.borderGold,
  },
  ticketAccent: {
    height: 3,
    flexDirection: "row",
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    padding: 17,
    paddingBottom: 0,
  },
  eventInfo: {
    flex: 1,
  },
  eventLabel: {
    color: T.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  eventName: {
    color: T.text,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 7,
  },
  artistName: {
    color: T.secondary,
    fontSize: 10,
    marginTop: 5,
  },
  categoryBadge: {
    backgroundColor: T.goldSoft,
    borderWidth: 1,
    borderColor: T.borderGold,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  categoryText: {
    color: T.goldLight,
    fontSize: 9,
    fontWeight: "800",
  },
  cardDivider: {
    height: 1,
    backgroundColor: T.border,
    marginHorizontal: 17,
    marginVertical: 17,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 17,
    marginBottom: 15,
  },
  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    color: T.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },
  detailValue: {
    color: T.text,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 5,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(101,201,149,0.085)",
    borderWidth: 1,
    borderColor: "rgba(101,201,149,0.15)",
    borderRadius: 11,
    padding: 12,
    marginHorizontal: 17,
    marginTop: 3,
  },
  redeemedStatusContainer: {
    backgroundColor: "rgba(255,255,255,0.045)",
    borderColor: T.border,
  },
  statusTitle: {
    color: T.success,
    fontSize: 10,
    fontWeight: "800",
  },
  redeemedText: {
    color: T.secondary,
  },
  statusDescription: {
    color: T.muted,
    fontSize: 9,
    marginTop: 4,
  },
  checkInDetails: {
    borderTopWidth: 1,
    borderTopColor: T.border,
    marginTop: 16,
    paddingTop: 15,
    paddingHorizontal: 17,
  },
  checkInHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 15,
  },
  checkInHeadingText: {
    color: T.gold,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  checkedInByLabel: {
    marginTop: 14,
  },
  checkedInByRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  redeemButton: {
    overflow: "hidden",
    borderRadius: 12,
    marginHorizontal: 17,
    marginTop: 17,
    marginBottom: 17,
  },
  redeemGradient: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  redeemButtonText: {
    color: T.background,
    fontSize: 11,
    fontWeight: "800",
  },
  notFoundCard: {
    alignItems: "center",
    padding: 24,
    marginBottom: 25,
  },
  notFoundIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "rgba(217,130,130,0.10)",
    borderWidth: 1,
    borderColor: "rgba(217,130,130,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  notFoundTitle: {
    color: T.text,
    fontSize: 13,
    fontWeight: "800",
  },
  notFoundDescription: {
    color: T.muted,
    fontSize: 10,
    textAlign: "center",
    lineHeight: 17,
    marginTop: 7,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    backgroundColor: "rgba(214,180,106,0.055)",
    borderWidth: 1,
    borderColor: T.borderGold,
    borderRadius: 14,
    padding: 14,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: T.goldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  infoTitle: {
    color: T.goldLight,
    fontSize: 10,
    fontWeight: "800",
    marginBottom: 6,
  },
  infoText: {
    color: T.secondary,
    fontSize: 9,
    lineHeight: 16,
  },
  footerText: {
    color: T.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 27,
  },
  footerVersion: {
    color: "#514D46",
    fontSize: 8,
    letterSpacing: 1.2,
    textAlign: "center",
    marginTop: 6,
  },
});
