
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Music2,
  ShieldCheck,
  Ticket,
  UserRound,
} from "lucide-react-native";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../constants";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topSection}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={["#F2D99A", "#B89143"]}
              style={styles.logo}
            >
              <Music2 size={27} color="#080808" strokeWidth={2.5} />
            </LinearGradient>
          </View>

          <Text style={styles.brand}>KLIKKPAS</Text>
          <Text style={styles.tagline}>YOUR GATEWAY TO LIVE EXPERIENCES</Text>
        </View>

        <View style={styles.heroSection}>
          <View style={styles.ticketIcon}>
            <Ticket size={34} color={COLORS.primary} />
          </View>

          <Text style={styles.heading}>
            Every Moment{"\n"}
            <Text style={styles.headingGold}>Deserves a Ticket.</Text>
          </Text>

          <Text style={styles.description}>
            Discover unforgettable concerts and enjoy every moment with
            KlikkPas.
          </Text>
        </View>

        <View style={styles.selectionSection}>
          <Text style={styles.sectionTitle}>GET STARTED</Text>
          <Text style={styles.sectionSubtitle}>
            Choose how you want to use KlikkPas
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.optionCard,
              pressed && styles.pressed,
            ]}
            onPress={() => router.replace("/(tabs)")}
          >
            <View style={styles.optionIcon}>
              <UserRound size={23} color={COLORS.primary} />
            </View>

            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Continue as Customer</Text>
              <Text style={styles.optionDescription}>
                Explore concerts and purchase tickets.
              </Text>
            </View>

            <ArrowRight size={20} color={COLORS.primary} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.optionCard,
              styles.staffCard,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/staff/login")}
          >
            <View style={styles.optionIcon}>
              <ShieldCheck size={23} color={COLORS.primary} />
            </View>

            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Continue as Staff</Text>
              <Text style={styles.optionDescription}>
                Access staff tools and scan event tickets.
              </Text>
            </View>

            <ArrowRight size={20} color={COLORS.primary} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            EXPERIENCE MORE. WORRY LESS.
          </Text>
          <Text style={styles.copyright}>© 2026 KLIKKPAS</Text>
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
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 48,
    paddingBottom: 25,
    justifyContent: "space-between",
  },
  topSection: {
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: 13,
  },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: 4,
  },
  tagline: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 2,
    marginTop: 7,
  },
  heroSection: {
    alignItems: "center",
    marginTop: 65,
    marginBottom: 48,
  },
  ticketIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "rgba(214,180,106,0.09)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  heading: {
    color: COLORS.text,
    fontSize: 31,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 40,
    letterSpacing: -0.8,
  },
  headingGold: {
    color: COLORS.primary,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 15,
    maxWidth: 290,
  },
  selectionSection: {
    gap: 12,
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
  },
  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 5,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 19,
    padding: 16,
    minHeight: 86,
    gap: 13,
  },
  staffCard: {
    backgroundColor: "#111111",
    borderColor: COLORS.border,
  },
  optionIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "rgba(214,180,106,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: {
    flex: 1,
    gap: 5,
  },
  optionTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "800",
  },
  optionDescription: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.985 }],
  },
  footer: {
    alignItems: "center",
    marginTop: 45,
  },
  footerLine: {
    width: 42,
    height: 2,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 5,
    marginBottom: 13,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  copyright: {
    color: COLORS.textMuted,
    fontSize: 9,
    marginTop: 9,
  },
});