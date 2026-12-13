
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
  FileText,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../../constants";

export default function StaffRegisterScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [reason, setReason] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword ||
      !reason.trim()
    ) {
      Alert.alert(
        "Data Belum Lengkap",
        "Silakan lengkapi seluruh formulir pendaftaran."
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      Alert.alert("Email Tidak Valid", "Masukkan alamat email yang benar.");
      return;
    }

    if (phone.trim().length < 9) {
      Alert.alert(
        "Nomor HP Tidak Valid",
        "Masukkan nomor HP yang masih aktif."
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Password Terlalu Pendek",
        "Password harus memiliki minimal 8 karakter."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password Tidak Cocok",
        "Pastikan password dan konfirmasi password sama."
      );
      return;
    }

    // Simulasi pengajuan frontend.
    // Data belum dikirim atau disimpan ke server.
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <StatusBar barStyle="light-content" />

        <LinearGradient
          colors={["#242016", COLORS.background]}
          style={styles.successGlow}
        />

        <View style={styles.successContent}>
          <View style={styles.successIcon}>
            <CheckCircle2 size={54} color={COLORS.primary} strokeWidth={1.5} />
          </View>

          <Text style={styles.successTitle}>Application Submitted</Text>

          <Text style={styles.successSubtitle}>
            Pengajuan pendaftaran Staff kamu berhasil disimulasikan.
          </Text>

          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>APPLICATION STATUS</Text>

            <View style={styles.pendingRow}>
              <View style={styles.pendingDot} />
              <Text style={styles.pendingText}>Pending Approval</Text>
            </View>

            <Text style={styles.statusDescription}>
              Dalam sistem sebenarnya, kamu harus menunggu persetujuan Admin
              sebelum mendapatkan akses Staff.
            </Text>
          </View>

          <View style={styles.notice}>
            <ShieldCheck size={19} color={COLORS.primary} />
            <Text style={styles.noticeText}>
              Ini masih simulasi frontend. Pengajuan belum terkirim ke website
              Admin dan akun belum dibuat.
            </Text>
          </View>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/staff/login")}
          >
            <Text style={styles.primaryButtonText}>Back to Staff Login</Text>
            <ArrowRight size={19} color={COLORS.black} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={["rgba(214,180,106,0.09)", "transparent"]}
        style={styles.topGlow}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={21} color={COLORS.text} />
          </Pressable>

          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <UserPlus size={27} color={COLORS.primary} />
            </View>

            <Text style={styles.brand}>KLIKKPAS</Text>
            <Text style={styles.tagline}>STAFF REGISTRATION</Text>
          </View>

          <View style={styles.headingContainer}>
            <Text style={styles.title}>Join Our Team</Text>
            <Text style={styles.subtitle}>
              Daftarkan dirimu untuk menjadi bagian dari tim operasional
              KlikkPas.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.sectionTitle}>PERSONAL INFORMATION</Text>

            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputContainer}>
              <User size={19} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor={COLORS.textMuted}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>

            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Mail size={19} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="nama@email.com"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputContainer}>
              <Phone size={19} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="08xxxxxxxxxx"
                placeholderTextColor={COLORS.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.sectionDivider} />

            <Text style={styles.sectionTitle}>ACCOUNT SECURITY</Text>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <LockKeyhole size={19} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Minimal 8 karakter"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <EyeOff size={19} color={COLORS.textMuted} />
                ) : (
                  <Eye size={19} color={COLORS.textMuted} />
                )}
              </Pressable>
            </View>

            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.inputContainer}>
              <LockKeyhole size={19} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Ulangi password"
                placeholderTextColor={COLORS.textMuted}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
              />
              <Pressable
                onPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} color={COLORS.textMuted} />
                ) : (
                  <Eye size={19} color={COLORS.textMuted} />
                )}
              </Pressable>
            </View>

            <View style={styles.sectionDivider} />

            <Text style={styles.sectionTitle}>APPLICATION DETAILS</Text>

            <Text style={styles.label}>Why do you want to join?</Text>
            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <FileText
                size={19}
                color={COLORS.textMuted}
                style={{ marginTop: 3 }}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Ceritakan alasan kamu ingin menjadi Staff..."
                placeholderTextColor={COLORS.textMuted}
                value={reason}
                onChangeText={setReason}
                multiline
                textAlignVertical="top"
                maxLength={500}
              />
            </View>

            <Text style={styles.characterCount}>
              {reason.length}/500 karakter
            </Text>

            <View style={styles.approvalNotice}>
              <ShieldCheck size={20} color={COLORS.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.approvalTitle}>
                  Admin Approval Required
                </Text>
                <Text style={styles.approvalDescription}>
                  Setiap pendaftaran akan melalui proses persetujuan Admin.
                  Akses Staff hanya diberikan setelah disetujui.
                </Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleSubmit}
            >
              <Text style={styles.primaryButtonText}>
                Submit Application
              </Text>
              <ArrowRight size={19} color={COLORS.black} />
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Already have an account?</Text>
              <Pressable onPress={() => router.replace("/staff/login")}>
                <Text style={styles.loginLink}> Sign In</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.footer}>
            KLIKKPAS STAFF PORTAL · SECURE ACCESS
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 52,
    paddingBottom: 40,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginTop: 26,
  },
  logoContainer: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: "rgba(214,180,106,0.12)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  brand: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 3,
  },
  tagline: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2.5,
    marginTop: 5,
  },
  headingContainer: {
    marginTop: 32,
    marginBottom: 27,
  },
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
  },
  form: {
    width: "100%",
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.7,
    marginBottom: 18,
  },
  label: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 9,
  },
  inputContainer: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 0,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 25,
  },
  textAreaContainer: {
    height: 125,
    alignItems: "flex-start",
    paddingTop: 16,
  },
  textArea: {
    height: 95,
    textAlignVertical: "top",
    lineHeight: 20,
  },
  characterCount: {
    color: COLORS.textMuted,
    fontSize: 10,
    textAlign: "right",
    marginTop: -12,
    marginBottom: 22,
  },
  approvalNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 15,
    borderRadius: 14,
    backgroundColor: "rgba(214,180,106,0.07)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    marginBottom: 25,
  },
  approvalTitle: {
    color: COLORS.primaryLight,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 5,
  },
  approvalDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 18,
  },
  primaryButton: {
    height: 56,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primaryButtonText: {
    color: COLORS.black,
    fontSize: 14,
    fontWeight: "800",
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 23,
  },
  loginText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  loginLink: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  footer: {
    color: COLORS.textMuted,
    fontSize: 9,
    letterSpacing: 1.4,
    textAlign: "center",
    marginTop: 35,
  },
  successContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    paddingHorizontal: 25,
  },
  successGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 350,
  },
  successContent: {
    alignItems: "center",
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 32,
    backgroundColor: "rgba(214,180,106,0.1)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  successTitle: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
  },
  successSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 28,
  },
  statusCard: {
    width: "100%",
    padding: 20,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  pendingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 15,
  },
  pendingDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.warning,
  },
  pendingText: {
    color: COLORS.warning,
    fontSize: 15,
    fontWeight: "700",
  },
  statusDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 19,
    marginTop: 12,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 18,
    marginBottom: 25,
  },
  noticeText: {
    flex: 1,
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 17,
  },
});
