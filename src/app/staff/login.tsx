
import { useState } from "react";
import {
  Alert,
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
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../../constants";

export default function StaffLoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        "Incomplete Information",
        "Please enter your email and password."
      );
      return;
    }

    router.replace("/staff/dashboard");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            style={styles.backButton}
            onPress={() => router.replace("/")}
          >
            <ArrowLeft size={19} color={COLORS.text} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <View style={styles.header}>
            <LinearGradient
              colors={["#F2D99A", "#B89143"]}
              style={styles.logo}
            >
              <ShieldCheck
                size={30}
                color={COLORS.background}
                strokeWidth={2.4}
              />
            </LinearGradient>

            <Text style={styles.brand}>KLIKKPAS</Text>
            <Text style={styles.brandSubtitle}>STAFF PORTAL</Text>
          </View>

          <View style={styles.headingSection}>
            <Text style={styles.heading}>Welcome Back</Text>
            <Text style={styles.description}>
              Sign in to your staff account and manage event entry with ease.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>

            <View style={styles.inputContainer}>
              <Mail size={19} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={styles.inputLabel}>PASSWORD</Text>

            <View style={styles.inputContainer}>
              <LockKeyhole size={19} color={COLORS.primary} />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
              >
                {showPassword ? (
                  <EyeOff size={19} color={COLORS.textSecondary} />
                ) : (
                  <Eye size={19} color={COLORS.textSecondary} />
                )}
              </Pressable>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.loginButton,
                pressed && styles.pressed,
              ]}
              onPress={handleLogin}
            >
              <LinearGradient
                colors={["#F2D99A", "#D6B46A", "#B89143"]}
                style={styles.loginGradient}
              >
                <Text style={styles.loginButtonText}>Sign In</Text>
                <ArrowRight size={19} color="#080808" />
              </LinearGradient>
            </Pressable>
          </View>

          <View style={styles.registerSection}>
            <Text style={styles.registerText}>
              Don't have a staff account?
            </Text>

            <Pressable onPress={() => router.push("/staff/register")}>
              <Text style={styles.registerLink}>Apply as Staff</Text>
            </Pressable>
          </View>

          <View style={styles.securityNote}>
            <ShieldCheck size={17} color={COLORS.primary} />
            <Text style={styles.securityText}>
              Demo Mode: Authentication is not connected to the backend.
            </Text>
          </View>

          <Text style={styles.footer}>
            © 2026 KLIKKPAS · STAFF PORTAL
          </Text>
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
    backgroundColor: COLORS.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 15,
    paddingBottom: 25,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    alignSelf: "flex-start",
    paddingVertical: 10,
  },
  backText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  header: {
    alignItems: "center",
    marginTop: 35,
  },
  logo: {
    width: 66,
    height: 66,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  brand: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: 4,
  },
  brandSubtitle: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 3,
    marginTop: 7,
  },
  headingSection: {
    marginTop: 48,
    marginBottom: 30,
  },
  heading: {
    color: COLORS.text,
    fontSize: 29,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 10,
    maxWidth: 300,
  },
  form: {
    gap: 13,
  },
  inputLabel: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginTop: 8,
  },
  inputContainer: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 14,
  },
  loginButton: {
    borderRadius: 15,
    overflow: "hidden",
    marginTop: 19,
  },
  loginGradient: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loginButtonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "900",
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.985 }],
  },
  registerSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 28,
  },
  registerText: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  registerLink: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "800",
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(214,180,106,0.07)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 13,
    padding: 13,
    marginTop: 38,
  },
  securityText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    flexShrink: 1,
  },
  footer: {
    color: COLORS.textMuted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.3,
    textAlign: "center",
    marginTop: 35,
  },
});
