
import { useState } from "react";
import {
  Alert,
  Pressable,
  SafeAreaView,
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
  CheckCircle2,
  ClipboardCheck,
  Search,
  Ticket,
  UserRound,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../../constants";

export default function RedemptionScreen() {
  const router = useRouter();

  const [bookingCode, setBookingCode] = useState("");
  const [searched, setSearched] = useState(false);
  const [redeemed, setRedeemed] = useState(false);

  const handleSearch = () => {
    if (!bookingCode.trim()) {
      Alert.alert("Missing Booking Code", "Please enter a booking code.");
      return;
    }

    setSearched(true);
    setRedeemed(false);
  };

  const handleRedeem = () => {
    Alert.alert(
      "Confirm Redemption",
      "This is a demo redemption. No real ticket will be redeemed.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => setRedeemed(true),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.title}>Ticket Redemption</Text>
            <Text style={styles.subtitle}>Voucher exchange management</Text>
          </View>
        </View>

        <View style={styles.demoBanner}>
          <ClipboardCheck size={18} color={COLORS.primary} />
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>DEMO MODE</Text>
            <Text style={styles.bannerDescription}>
              Redemption is currently a frontend simulation.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Verification</Text>
          <Text style={styles.sectionDescription}>
            Enter the customer's booking code to find their ticket.
          </Text>

          <View style={styles.inputContainer}>
            <Ticket size={19} color={COLORS.primary} />
            <TextInput
              style={styles.input}
              placeholder="Enter booking code"
              placeholderTextColor={COLORS.textMuted}
              value={bookingCode}
              onChangeText={(value) => {
                setBookingCode(value);
                setSearched(false);
                setRedeemed(false);
              }}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.searchButton,
              pressed && styles.pressed,
            ]}
            onPress={handleSearch}
          >
            <Search size={18} color={COLORS.background} />
            <Text style={styles.searchButtonText}>Find Booking</Text>
          </Pressable>
        </View>

        {searched && (
          <View style={styles.resultSection}>
            <Text style={styles.sectionTitle}>Booking Details</Text>

            {bookingCode.trim().toUpperCase() === "KLP-DEMO-0001" ? (
              <View style={styles.ticketCard}>
                <View style={styles.ticketHeader}>
                  <View>
                    <Text style={styles.eventLabel}>EVENT</Text>
                    <Text style={styles.eventName}>Concert Experience</Text>
                  </View>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>VIP</Text>
                  </View>
                </View>

                <View style={styles.cardDivider} />

                <View style={styles.detailRow}>
                  <UserRound size={17} color={COLORS.primary} />
                  <View>
                    <Text style={styles.detailLabel}>CUSTOMER</Text>
                    <Text style={styles.detailValue}>Demo Customer</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Ticket size={17} color={COLORS.primary} />
                  <View>
                    <Text style={styles.detailLabel}>BOOKING CODE</Text>
                    <Text style={styles.detailValue}>
                      KLP-DEMO-0001
                    </Text>
                  </View>
                </View>

                <View style={styles.statusContainer}>
                  {redeemed ? (
                    <>
                      <CheckCircle2 size={19} color={COLORS.success} />
                      <Text style={styles.successText}>
                        Demo Redemption Completed
                      </Text>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={19} color={COLORS.success} />
                      <Text style={styles.successText}>
                        Demo Booking Found
                      </Text>
                    </>
                  )}
                </View>

                {!redeemed && (
                  <Pressable
                    style={styles.redeemButton}
                    onPress={handleRedeem}
                  >
                    <LinearGradient
                      colors={["#F2D99A", "#D6B46A", "#B89143"]}
                      style={styles.redeemGradient}
                    >
                      <ClipboardCheck
                        size={18}
                        color={COLORS.background}
                      />
                      <Text style={styles.redeemButtonText}>
                        Confirm Redemption
                      </Text>
                    </LinearGradient>
                  </Pressable>
                )}
              </View>
            ) : (
              <View style={styles.notFoundCard}>
                <Search size={25} color={COLORS.danger} />
                <Text style={styles.notFoundTitle}>Booking Not Found</Text>
                <Text style={styles.notFoundDescription}>
                  This demo only recognizes booking code KLP-DEMO-0001.
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Important Information</Text>
          <Text style={styles.infoText}>
            This page uses sample data. Real booking verification and
            redemption records require backend integration.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: 22,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginBottom: 27,
  },
  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: "900",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 5,
  },
  demoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    backgroundColor: "rgba(214,180,106,0.08)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 15,
    marginBottom: 28,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  bannerDescription: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 5,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
  },
  sectionDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 7,
    marginBottom: 18,
  },
  inputContainer: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 14,
  },
  searchButton: {
    height: 53,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 14,
  },
  searchButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: "900",
  },
  pressed: {
    opacity: 0.75,
  },
  resultSection: {
    marginBottom: 25,
  },
  ticketCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 18,
    padding: 18,
    marginTop: 15,
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eventLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  eventName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 7,
  },
  categoryBadge: {
    backgroundColor: "rgba(214,180,106,0.14)",
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  categoryText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "900",
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 20,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 17,
  },
  detailLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  detailValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 5,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "rgba(34,197,94,0.08)",
    borderRadius: 11,
    padding: 13,
    marginTop: 5,
  },
  successText: {
    color: COLORS.success,
    fontSize: 11,
    fontWeight: "800",
    flexShrink: 1,
  },
  redeemButton: {
    overflow: "hidden",
    borderRadius: 13,
    marginTop: 17,
  },
  redeemGradient: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  redeemButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: "900",
  },
  notFoundCard: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    padding: 25,
    marginTop: 15,
  },
  notFoundTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 12,
  },
  notFoundDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 7,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoTitle: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "900",
    marginBottom: 8,
  },
  infoText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 18,
  },
});
