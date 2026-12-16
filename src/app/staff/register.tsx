
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Alert,
  Animated,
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
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const T = {
  background: "#050507",
  surface: "#101013",
  surfaceLight: "#17171B",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  goldDark: "#B89143",
  text: "#F5F1E8",
  textSecondary: "#96939A",
  textMuted: "#66636B",
  border: "rgba(255,255,255,0.075)",
  borderGold: "rgba(214,180,106,0.2)",
  warning: "#D6B46A",
  success: "#75C99A",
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
      duration: 600,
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
                outputRange: [16, 0],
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

function GlassCard({ children }: { children: ReactNode }) {
  return (
    <View style={styles.glassWrapper}>
      <BlurView intensity={18} tint="dark" style={styles.glassCard}>
        <LinearGradient
          colors={[
            "rgba(255,255,255,0.055)",
            "rgba(255,255,255,0.012)",
          ]}
          style={StyleSheet.absoluteFill}
        />
        {children}
      </BlurView>
    </View>
  );
}

function InputField({
  label,
  icon: Icon,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize = "none",
  autoCorrect = false,
  secureTextEntry,
  rightElement,
  multiline = false,
  maxLength,
  onSubmitEditing,
  returnKeyType,
}: {
  label: string;
  icon: typeof User;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "default" | "email-address" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  secureTextEntry?: boolean;
  rightElement?: ReactNode;
  multiline?: boolean;
  maxLength?: number;
  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "next";
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View
        style={[
          styles.inputContainer,
          multiline && styles.textAreaContainer,
        ]}
      >
        <Icon
          size={18}
          color={T.gold}
          style={multiline ? styles.textAreaIcon : undefined}
        />

        <TextInput
          style={[styles.input, multiline && styles.textArea]}
          placeholder={placeholder}
          placeholderTextColor={T.textMuted}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          maxLength={maxLength}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
        />

        {rightElement}
      </View>
    </View>
  );
}

function PasswordToggle({
  visible,
  onPress,
}: {
  visible: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.passwordToggle}>
      {visible ? (
        <EyeOff size={18} color={T.textSecondary} />
      ) : (
        <Eye size={18} color={T.textSecondary} />
      )}
    </Pressable>
  );
}

function ApprovalNotice() {
  return (
    <View style={styles.approvalNotice}>
      <View style={styles.noticeIcon}>
        <ShieldCheck size={19} color={T.gold} />
      </View>

      <View style={styles.noticeContent}>
        <Text style={styles.noticeTitle}>Admin Approval Required</Text>
        <Text style={styles.noticeDescription}>
          Setiap pendaftaran akan melalui proses persetujuan Admin. Akses Staff
          hanya diberikan setelah disetujui.
        </Text>
      </View>
    </View>
  );
}

export default function StaffRegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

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

        <View style={styles.successGlow} />

        <ScrollView
          contentContainerStyle={[
            styles.successScroll,
            {
              paddingTop: Math.max(insets.top, 20),
              paddingBottom: Math.max(insets.bottom, 20),
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Reveal>
            <View style={styles.successContent}>
              <View style={styles.successIconOuter}>
                <LinearGradient
                  colors={[
                    "rgba(214,180,106,0.22)",
                    "rgba(214,180,106,0.06)",
                  ]}
                  style={styles.successIcon}
                >
                  <CheckCircle2
                    size={48}
                    color={T.goldLight}
                    strokeWidth={1.7}
                  />
                </LinearGradient>
              </View>

              <View style={styles.successEyebrow}>
                <Sparkles size={13} color={T.gold} />
                <Text style={styles.successEyebrowText}>
                  APPLICATION RECEIVED
                </Text>
              </View>

              <Text style={styles.successTitle}>Application Submitted</Text>

              <Text style={styles.successSubtitle}>
                Pengajuan pendaftaran Staff kamu berhasil disimulasikan.
              </Text>
            </View>
          </Reveal>

          <Reveal delay={120}>
            <GlassCard>
              <View style={styles.statusCard}>
                <Text style={styles.statusLabel}>APPLICATION STATUS</Text>

                <View style={styles.pendingRow}>
                  <View style={styles.pendingDot} />
                  <Text style={styles.pendingText}>Pending Approval</Text>
                </View>

                <Text style={styles.statusDescription}>
                  Dalam sistem sebenarnya, kamu harus menunggu persetujuan
                  Admin sebelum mendapatkan akses Staff.
                </Text>

                <View style={styles.statusDivider} />

                <View style={styles.applicantRow}>
                  <View style={styles.applicantIcon}>
                    <User size={16} color={T.gold} />
                  </View>

                  <View style={styles.applicantInfo}>
                    <Text style={styles.applicantLabel}>APPLICANT</Text>
                    <Text style={styles.applicantName}>{fullName.trim()}</Text>
                  </View>
                </View>
              </View>
            </GlassCard>
          </Reveal>

          <Reveal delay={220}>
            <View style={styles.simulationNotice}>
              <ShieldCheck size={19} color={T.gold} />
              <Text style={styles.simulationNoticeText}>
                Ini masih simulasi frontend. Pengajuan belum terkirim ke
                website Admin dan akun belum dibuat.
              </Text>
            </View>
          </Reveal>

          <Reveal delay={300}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              onPress={() => router.replace("/staff/login")}
            >
              <LinearGradient
                colors={[T.goldLight, T.gold, T.goldDark]}
                style={styles.primaryButtonGradient}
              >
                <Text style={styles.primaryButtonText}>
                  Back to Staff Login
                </Text>
                <ArrowRight size={19} color={T.background} />
              </LinearGradient>
            </Pressable>
          </Reveal>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.backgroundGlow} />
      <View style={styles.backgroundGlowSecondary} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top, 16) + 12,
              paddingBottom: Math.max(insets.bottom, 20) + 30,
            },
          ]}
        >
          <Reveal>
            <Pressable
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
              onPress={() => router.replace("/staff/login")}
            >
              <ArrowLeft size={19} color={T.textSecondary} />
            </Pressable>
          </Reveal>

          <Reveal delay={90}>
            <View style={styles.headingContainer}>
              <View style={styles.eyebrow}>
                <UserPlus size={13} color={T.gold} />
                <Text style={styles.eyebrowText}>STAFF REGISTRATION</Text>
              </View>

              <Text style={styles.title}>Join Our Team</Text>

              <Text style={styles.subtitle}>
                Daftarkan dirimu untuk menjadi bagian dari tim operasional
                KlikkPas.
              </Text>
            </View>
          </Reveal>

          <Reveal delay={150}>
            <GlassCard>
              <View style={styles.form}>
                <View style={styles.sectionHeading}>
                  <View style={styles.sectionIcon}>
                    <User size={16} color={T.gold} />
                  </View>
                  <View>
                    <Text style={styles.sectionTitle}>
                      Personal Information
                    </Text>
                    <Text style={styles.sectionSubtitle}>
                      Informasi dasar calon Staff
                    </Text>
                  </View>
                </View>

                <InputField
                  label="FULL NAME"
                  icon={User}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Masukkan nama lengkap"
                  autoCapitalize="words"
                  returnKeyType="next"
                />

                <InputField
                  label="EMAIL ADDRESS"
                  icon={Mail}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="nama@email.com"
                  keyboardType="email-address"
                  returnKeyType="next"
                />

                <InputField
                  label="PHONE NUMBER"
                  icon={Phone}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="08xxxxxxxxxx"
                  keyboardType="phone-pad"
                  returnKeyType="next"
                />

                <View style={styles.sectionDivider} />

                <View style={styles.sectionHeading}>
                  <View style={styles.sectionIcon}>
                    <LockKeyhole size={16} color={T.gold} />
                  </View>
                  <View>
                    <Text style={styles.sectionTitle}>Account Security</Text>
                    <Text style={styles.sectionSubtitle}>
                      Buat kredensial akun Staff
                    </Text>
                  </View>
                </View>

                <InputField
                  label="PASSWORD"
                  icon={LockKeyhole}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimal 8 karakter"
                  secureTextEntry={!showPassword}
                  rightElement={
                    <PasswordToggle
                      visible={showPassword}
                      onPress={() => setShowPassword((value) => !value)}
                    />
                  }
                />

                <InputField
                  label="CONFIRM PASSWORD"
                  icon={LockKeyhole}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Ulangi password"
                  secureTextEntry={!showConfirmPassword}
                  rightElement={
                    <PasswordToggle
                      visible={showConfirmPassword}
                      onPress={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                    />
                  }
                />

                <View style={styles.sectionDivider} />

                <View style={styles.sectionHeading}>
                  <View style={styles.sectionIcon}>
                    <FileText size={16} color={T.gold} />
                  </View>
                  <View>
                    <Text style={styles.sectionTitle}>Application Details</Text>
                    <Text style={styles.sectionSubtitle}>
                      Ceritakan motivasi pendaftaranmu
                    </Text>
                  </View>
                </View>

                <InputField
                  label="WHY DO YOU WANT TO JOIN?"
                  icon={FileText}
                  value={reason}
                  onChangeText={setReason}
                  placeholder="Ceritakan alasan kamu ingin menjadi Staff..."
                  multiline
                  maxLength={500}
                />

                <Text style={styles.characterCount}>
                  {reason.length}/500 karakter
                </Text>

                <ApprovalNotice />

                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleSubmit}
                >
                  <LinearGradient
                    colors={[T.goldLight, T.gold, T.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.primaryButtonGradient}
                  >
                    <Text style={styles.primaryButtonText}>
                      Submit Application
                    </Text>
                    <ArrowRight size={19} color={T.background} />
                  </LinearGradient>
                </Pressable>

                <View style={styles.loginRow}>
                  <Text style={styles.loginText}>
                    Already have an account?
                  </Text>
                  <Pressable
                    onPress={() => router.replace("/staff/login")}
                    hitSlop={8}
                  >
                    <Text style={styles.loginLink}>Sign In</Text>
                  </Pressable>
                </View>
              </View>
            </GlassCard>
          </Reveal>

          <Reveal delay={230}>
            <Text style={styles.footer}>
              KLIKKPAS STAFF PORTAL · SECURE ACCESS
            </Text>
          </Reveal>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: T.background,
  },
  backgroundGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 320,
    backgroundColor: "rgba(214,180,106,0.035)",
  },
  backgroundGlowSecondary: {
    position: "absolute",
    bottom: 100,
    right: -110,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(184,145,67,0.035)",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 23,
  },
  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: T.border,
    backgroundColor: "rgba(255,255,255,0.035)",
    alignItems: "center",
    justifyContent: "center",
  },
  headingContainer: {
    marginTop: 12,
    marginBottom: 25,
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  eyebrowText: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.7,
  },
  title: {
    color: T.text,
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  subtitle: {
    color: T.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
    maxWidth: 310,
  },
  glassWrapper: {
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.borderGold,
    backgroundColor: "rgba(17,17,20,0.82)",
  },
  glassCard: {
    padding: 19,
    overflow: "hidden",
  },
  form: {
    gap: 17,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 3,
  },
  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "rgba(214,180,106,0.1)",
    borderWidth: 1,
    borderColor: T.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    color: T.text,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    color: T.textMuted,
    fontSize: 10,
    marginTop: 3,
  },
  fieldGroup: {
    gap: 9,
  },
  inputLabel: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  inputContainer: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: T.border,
    backgroundColor: "rgba(255,255,255,0.035)",
  },
  input: {
    flex: 1,
    color: T.text,
    fontSize: 12,
    paddingVertical: 14,
  },
  passwordToggle: {
    padding: 3,
  },
  textAreaContainer: {
    minHeight: 125,
    alignItems: "flex-start",
    paddingTop: 15,
  },
  textArea: {
    minHeight: 95,
    textAlignVertical: "top",
    lineHeight: 19,
    paddingTop: 0,
  },
  textAreaIcon: {
    marginTop: 2,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: T.border,
    marginVertical: 5,
  },
  characterCount: {
    color: T.textMuted,
    fontSize: 10,
    textAlign: "right",
    marginTop: -11,
    marginBottom: 2,
  },
  approvalNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(214,180,106,0.055)",
    borderWidth: 1,
    borderColor: T.borderGold,
  },
  noticeIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  noticeContent: {
    flex: 1,
    gap: 5,
  },
  noticeTitle: {
    color: T.goldLight,
    fontSize: 11,
    fontWeight: "800",
  },
  noticeDescription: {
    color: T.textSecondary,
    fontSize: 10,
    lineHeight: 17,
  },
  primaryButton: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 2,
  },
  primaryButtonGradient: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primaryButtonText: {
    color: T.background,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  loginRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 3,
  },
  loginText: {
    color: T.textSecondary,
    fontSize: 11,
  },
  loginLink: {
    color: T.gold,
    fontSize: 11,
    fontWeight: "800",
  },
  footer: {
    color: T.textMuted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.2,
    textAlign: "center",
    marginTop: 27,
  },
  successContainer: {
    flex: 1,
    backgroundColor: T.background,
  },
  successGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 350,
    backgroundColor: "rgba(214,180,106,0.045)",
  },
  successScroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  successContent: {
    alignItems: "center",
    marginBottom: 28,
  },
  successIconOuter: {
    borderRadius: 30,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.borderGold,
    marginBottom: 23,
  },
  successIcon: {
    width: 88,
    height: 88,
    alignItems: "center",
    justifyContent: "center",
  },
  successEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 12,
  },
  successEyebrowText: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  successTitle: {
    color: T.text,
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  successSubtitle: {
    color: T.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 9,
    maxWidth: 290,
  },
  statusCard: {
    padding: 19,
  },
  statusLabel: {
    color: T.textMuted,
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
    backgroundColor: T.warning,
  },
  pendingText: {
    color: T.goldLight,
    fontSize: 14,
    fontWeight: "800",
  },
  statusDescription: {
    color: T.textSecondary,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 11,
  },
  statusDivider: {
    height: 1,
    backgroundColor: T.border,
    marginVertical: 17,
  },
  applicantRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  applicantIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  applicantInfo: {
    flex: 1,
    gap: 3,
  },
  applicantLabel: {
    color: T.textMuted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  applicantName: {
    color: T.text,
    fontSize: 12,
    fontWeight: "700",
  },
  simulationNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    marginTop: 18,
    marginBottom: 23,
    paddingHorizontal: 3,
  },
  simulationNoticeText: {
    flex: 1,
    color: T.textSecondary,
    fontSize: 10,
    lineHeight: 17,
  },
});