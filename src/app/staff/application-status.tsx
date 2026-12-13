
import { StyleSheet, Text, View, Pressable, StatusBar } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Clock3,
  ShieldCheck,
  ClipboardCheck,
  Mail,
} from "lucide-react-native";
import { COLORS } from "../../constants";

export default function StaffApplicationStatusScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={["rgba(214,180,106,0.10)", "transparent"]}
        style={styles.backgroundGlow}
      />

      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.replace("/staff/login")}
        >
          <ArrowLeft size={21} color={COLORS.text} />
        </Pressable>

        <Text style={styles.headerTitle}>Application Status</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconWrapper}>
          <Clock3 size={48} color={COLORS.warning} strokeWidth={1.6} />
        </View>

        <Text style={styles.title}>Under Review</Text>

        <Text style={styles.subtitle}>
          Pendaftaran Staff kamu sedang menunggu proses pemeriksaan dan
          persetujuan dari Admin KlikkPas.
        </Text>

        <View style={styles.statusCard}>
          <Text style={styles.cardLabel}>CURRENT APPLICATION STATUS</Text>

          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Pending Approval</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <ClipboardCheck size={19} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Application Submitted</Text>
              <Text style={styles.infoDescription}>
                Formulir pendaftaran telah selesai diisi.
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <ShieldCheck size={19} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Admin Verification</Text>
              <Text style={styles.infoDescription}>
                Admin akan memeriksa dan menentukan status pendaftaran.
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Mail size={19} color={COLORS.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Access Notification</Text>
              <Text style={styles.infoDescription}>
                Informasi persetujuan akan tersedia setelah sistem backend
                terhubung.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.notice}>
          <ShieldCheck size={19} color={COLORS.primary} />
          <Text style={styles.noticeText}>
            Kamu belum bisa mengakses Staff Dashboard sebelum mendapatkan
            persetujuan Admin.
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.85 },
          ]}
          onPress={() => router.replace("/staff/login")}
        >
          <Text style={styles.buttonText}>Back to Staff Login</Text>
        </Pressable>

        <Text style={styles.footer}>KLIKKPAS STAFF PORTAL</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 24,
  },
  backgroundGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 320,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 55,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  iconWrapper: {
    width: 100,
    height: 100,
    borderRadius: 32,
    backgroundColor: "rgba(245,158,11,0.10)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  title: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 28,
    paddingHorizontal: 5,
  },
  statusCard: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 19,
  },
  cardLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 15,
    marginBottom: 19,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.warning,
  },
  statusText: {
    color: COLORS.warning,
    fontSize: 15,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
    marginBottom: 20,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
  infoDescription: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 17,
    marginTop: 4,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 19,
    marginBottom: 24,
  },
  noticeText: {
    flex: 1,
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 17,
  },
  button: {
    width: "100%",
    height: 54,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: COLORS.black,
    fontSize: 13,
    fontWeight: "800",
  },
  footer: {
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 25,
  },
});
