import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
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
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const T = {
  background: "#050507",
  surface: "#101013",
  gold: "#D6B46A",
  goldLight: "#F2D99A",
  goldDark: "#B89143",
  text: "#F5F1E8",
  textSecondary: "#96939A",
  textMuted: "#66636B",
  border: "rgba(255,255,255,0.075)",
  borderGold: "rgba(214,180,106,0.2)",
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
      duration: 650,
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
                outputRange: [18, 0],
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

export default function CustomerRegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = () => {
    if (
      !fullName.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      Alert.alert(
        "Incomplete Information",
        "Please complete all required fields."
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address."
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Your password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Your password confirmation does not match."
      );
      return;
    }

    Alert.alert(
      "Registration Successful",
      "Your demo customer account has been created.",
      [
        {
          text: "Continue",
          onPress: () => router.replace("/auth/customer-login"),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <View style={styles.backgroundGlow} />
      <View style={styles.backgroundGlowSecondary} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            {
              paddingTop: Math.max(insets.top, 12) + 8,
              paddingBottom: Math.max(insets.bottom, 20) + 24,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Reveal>
            <Pressable
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
              onPress={() => router.replace("/auth/customer-login")}
            >
              <ArrowLeft size={18} color={T.textSecondary} />
              <Text style={styles.backText}>Back</Text>
            </Pressable>
          </Reveal>

          <Reveal delay={120}>
            <View style={styles.headingSection}>
              <View style={styles.eyebrow}>
                <Sparkles size={13} color={T.gold} />
                <Text style={styles.eyebrowText}>CUSTOMER REGISTRATION</Text>
              </View>

              <Text style={styles.heading}>Create Account</Text>
              <Text style={styles.description}>
                Join KlikkPas and get ready to experience your favorite events.
              </Text>
            </View>
          </Reveal>

          <Reveal delay={200}>
            <GlassCard>
              <View style={styles.form}>
                <View style={styles.formHeading}>
                  <Text style={styles.formTitle}>Get Started</Text>
                  <Text style={styles.formSubtitle}>
                    Enter your details to create an account
                  </Text>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.inputLabel}>FULL NAME</Text>

                  <View style={styles.inputContainer}>
                    <UserRound size={18} color={T.gold} />

                    <TextInput
                      style={styles.input}
                      placeholder="Enter your full name"
                      placeholderTextColor={T.textMuted}
                      value={fullName}
                      onChangeText={setFullName}
                      autoCapitalize="words"
                      autoCorrect={false}
                      returnKeyType="next"
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>

                  <View style={styles.inputContainer}>
                    <Mail size={18} color={T.gold} />

                    <TextInput
                      style={styles.input}
                      placeholder="Enter your email"
                      placeholderTextColor={T.textMuted}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="next"
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.inputLabel}>PASSWORD</Text>

                  <View style={styles.inputContainer}>
                    <LockKeyhole size={18} color={T.gold} />

                    <TextInput
                      style={styles.input}
                      placeholder="Create a password"
                      placeholderTextColor={T.textMuted}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="next"
                    />

                    <Pressable
                      onPress={() => setShowPassword((previous) => !previous)}
                      hitSlop={10}
                      style={styles.passwordToggle}
                    >
                      {showPassword ? (
                        <EyeOff size={18} color={T.textSecondary} />
                      ) : (
                        <Eye size={18} color={T.textSecondary} />
                      )}
                    </Pressable>
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>

                  <View style={styles.inputContainer}>
                    <LockKeyhole size={18} color={T.gold} />

                    <TextInput
                      style={styles.input}
                      placeholder="Re-enter your password"
                      placeholderTextColor={T.textMuted}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="done"
                      onSubmitEditing={handleRegister}
                    />

                    <Pressable
                      onPress={() =>
                        setShowConfirmPassword((previous) => !previous)
                      }
                      hitSlop={10}
                      style={styles.passwordToggle}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} color={T.textSecondary} />
                      ) : (
                        <Eye size={18} color={T.textSecondary} />
                      )}
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.registerButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleRegister}
                >
                  <LinearGradient
                    colors={[T.goldLight, T.gold, T.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.registerGradient}
                  >
                    <Text style={styles.registerButtonText}>
                      Create Account
                    </Text>
                    <ArrowRight size={19} color={T.background} />
                  </LinearGradient>
                </Pressable>

                <View style={styles.formFooter}>
                  <View style={styles.footerLine} />
                  <Text style={styles.formFooterText}>
                    CUSTOMER ACCOUNT REGISTRATION
                  </Text>
                  <View style={styles.footerLine} />
                </View>
              </View>
            </GlassCard>
          </Reveal>

          <Reveal delay={280}>
            <View style={styles.loginSection}>
              <Text style={styles.loginText}>
                Already have an account?
              </Text>

              <Pressable
                onPress={() => router.replace("/auth/customer-login")}
                hitSlop={8}
              >
                <Text style={styles.loginLink}>Sign In</Text>
              </Pressable>
            </View>
          </Reveal>

          <Reveal delay={350}>
            <View style={styles.securityNote}>
              <View style={styles.securityIcon}>
                <ShieldCheck size={17} color={T.gold} />
              </View>

              <View style={styles.securityContent}>
                <Text style={styles.securityTitle}>Demo Environment</Text>
                <Text style={styles.securityText}>
                  Account registration is not connected to the backend yet.
                </Text>
              </View>
            </View>
          </Reveal>

          <Reveal delay={420}>
            <Text style={styles.footer}>
              © 2026 KLIKKPAS · CUSTOMER PORTAL
            </Text>
          </Reveal>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: T.background,
  },
  backgroundGlow: {
    position: "absolute",
    top: 80,
    alignSelf: "center",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(214,180,106,0.045)",
  },
  backgroundGlowSecondary: {
    position: "absolute",
    bottom: 60,
    right: -100,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(184,145,67,0.035)",
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 25,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 9,
    paddingVertical: 10,
    paddingHorizontal: 3,
  },
  backText: {
    color: T.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  headingSection: {
    marginTop: 10,
    marginBottom: 30,
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 12,
  },
  eyebrowText: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  heading: {
    color: T.text,
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  description: {
    color: T.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
    maxWidth: 300,
  },
  glassWrapper: {
    borderRadius: 23,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.borderGold,
    backgroundColor: "rgba(17,17,20,0.82)",
  },
  glassCard: {
    padding: 20,
    overflow: "hidden",
  },
  form: {
    gap: 15,
  },
  formHeading: {
    marginBottom: 5,
  },
  formTitle: {
    color: T.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  formSubtitle: {
    color: T.textMuted,
    fontSize: 11,
    marginTop: 5,
  },
  fieldGroup: {
    gap: 9,
  },
  inputLabel: {
    color: T.gold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  inputContainer: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: 14,
    paddingHorizontal: 15,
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
  registerButton: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 7,
  },
  registerGradient: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  registerButtonText: {
    color: T.background,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  formFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 2,
  },
  footerLine: {
    flex: 1,
    height: 1,
    backgroundColor: T.border,
  },
  formFooterText: {
    color: T.textMuted,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  loginSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 25,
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
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(214,180,106,0.055)",
    borderWidth: 1,
    borderColor: T.borderGold,
    borderRadius: 15,
    padding: 14,
    marginTop: 32,
  },
  securityIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  securityContent: {
    flex: 1,
    gap: 4,
  },
  securityTitle: {
    color: T.goldLight,
    fontSize: 11,
    fontWeight: "800",
  },
  securityText: {
    color: T.textSecondary,
    fontSize: 10,
    lineHeight: 15,
  },
  footer: {
    color: T.textMuted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.3,
    textAlign: "center",
    marginTop: 30,
  },
});