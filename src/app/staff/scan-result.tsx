
import { useState } from "react";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  XCircle,
} from "lucide-react-native";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { COLORS } from "../../constants";

type ResultStatus = "valid" | "invalid" | "used";

const resultOptions: {
  value: ResultStatus;
  label: string;
}[] = [
  { value: "valid", label: "Valid" },
  { value: "invalid", label: "Invalid" },
  { value: "used", label: "Already Used" },
];

const resultContent = {
  valid: {
    title: "Ticket Valid",
    subtitle: "This ticket is eligible for entry.",
    description: "The ticket information is displayed as a preview. No actual ticket has been verified.",
    color: COLORS.success,
    background: "rgba(34,197,94,0.1)",
    icon: CheckCircle2,
    status: "VALID TICKET",
    action: "Continue to Next Scan",
  },
  invalid: {
    title: "Invalid Ticket",
    subtitle: "This ticket could not be verified.",
    description: "The ticket may be unrecognized or its information may not match the event.",
    color: COLORS.danger,
    background: "rgba(239,68,68,0.1)",
    icon: XCircle,
    status: "INVALID TICKET",
    action: "Scan Another Ticket",
  },
  used: {
    title: "Ticket Already Used",
    subtitle: "This ticket has a previous check-in record.",
    description: "A ticket that has already been redeemed must not be accepted again.",
    color: COLORS.warning,
    background: "rgba(245,158,11,0.1)",
    icon: ShieldAlert,
    status: "ALREADY USED",
    action: "Back to Scanner",
  },
};

export default function StaffScanResultScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<ResultStatus>("valid");

  const result = resultContent[status];
  const ResultIcon = result.icon;

  const handleNext = () => {
    router.replace("/staff/scanner");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={21} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Scan Result</Text>
            <Text style={styles.headerSubtitle}>TICKET VERIFICATION</Text>
          </View>

          <View style={styles.headerIcon}>
            <ShieldCheck size={20} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.previewNotice}>
          <Clock3 size={16} color={COLORS.primary} />
          <Text style={styles.previewNoticeText}>
            UI PREVIEW · Select a status to preview its appearance.
          </Text>
        </View>

        <Text style={styles.selectorTitle}>Preview Result Status</Text>

        <View style={styles.selector}>
          {resultOptions.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => setStatus(option.value)}
              style={[
                styles.selectorOption,
                status === option.value && styles.selectorOptionActive,
              ]}
            >
              <Text
                style={[
                  styles.selectorText,
                  status === option.value && styles.selectorTextActive,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.resultContainer}>
          <View
            style={[
              styles.resultIconContainer,
              { backgroundColor: result.background },
            ]}
          >
            <ResultIcon size={48} color={result.color} />
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: result.background },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: result.color },
              ]}
            />
            <Text style={[styles.statusText, { color: result.color }]}>
              {result.status}
            </Text>
          </View>

          <Text style={styles.resultTitle}>{result.title}</Text>
          <Text style={styles.resultSubtitle}>{result.subtitle}</Text>

          <Text style={styles.resultDescription}>
            {result.description}
          </Text>
        </View>

        <View style={styles.ticketCard}>
          <View style={styles.ticketHeader}>
            <View style={styles.ticketIcon}>
              <Ticket size={19} color={COLORS.primary} />
            </View>
            <View style={styles.ticketHeaderText}>
              <Text style={styles.ticketHeading}>Ticket Information</Text>
              <Text style={styles.ticketCaption}>SAMPLE DATA</Text>
            </View>
          </View>

          <View style={styles.ticketDivider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Ticket Code</Text>
            <Text style={styles.detailValue}>KLP-DEMO-0001</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Event</Text>
            <Text style={styles.detailValue}>Concert Experience</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Ticket Category</Text>
            <Text style={styles.detailValue}>VIP</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Gate</Text>
            <Text style={styles.detailValue}>Gate A</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Check-in Status</Text>
            <Text style={[styles.detailValue, { color: result.color }]}>
              {status === "valid"
                ? "Preview: Valid"
                : status === "invalid"
                  ? "Preview: Invalid"
                  : "Preview: Used"}
            </Text>
          </View>
        </View>

        <View style={styles.securityNote}>
          <ShieldCheck size={18} color={COLORS.primary} />
          <Text style={styles.securityText}>
            Final ticket validation and duplicate check-in prevention
            must be handled by the server.
          </Text>
        </View>

        <Pressable
          style={styles.primaryButton}
          onPress={handleNext}
        >
          <RotateCcw size={18} color={COLORS.background} />
          <Text style={styles.primaryButtonText}>
            {result.action}
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.replace("/staff/dashboard")}
        >
          <Text style={styles.secondaryButtonText}>
            Back to Dashboard
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          KLIKKPAS STAFF PORTAL · PREVIEW
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    marginLeft: 13,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginTop: 4,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  previewNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.08)",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    marginBottom: 22,
  },
  previewNoticeText: {
    color: COLORS.primaryLight,
    fontSize: 9,
    fontWeight: "700",
    flex: 1,
  },
  selectorTitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 10,
  },
  selector: {
    flexDirection: "row",
    gap: 7,
    marginBottom: 24,
  },
  selectorOption: {
    flex: 1,
    minHeight: 42,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  selectorOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: "rgba(214,180,106,0.1)",
  },
  selectorText: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
  },
  selectorTextActive: {
    color: COLORS.primaryLight,
  },
  resultContainer: {
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 27,
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },
  resultIconContainer: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 14,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  resultTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
  },
  resultSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },
  resultDescription: {
    color: COLORS.textMuted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 12,
  },
  ticketCard: {
    padding: 17,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 15,
  },
  ticketHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  ticketIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  ticketHeaderText: {
    marginLeft: 11,
  },
  ticketHeading: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "800",
  },
  ticketCaption: {
    color: COLORS.primary,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginTop: 4,
  },
  ticketDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 15,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  detailLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    flex: 1,
  },
  detailValue: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: "700",
    textAlign: "right",
    flex: 1,
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 13,
    borderRadius: 13,
    backgroundColor: "rgba(214,180,106,0.07)",
    marginBottom: 20,
  },
  securityText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 16,
  },
  primaryButton: {
    height: 52,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  primaryButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: "800",
  },
  secondaryButton: {
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 9,
  },
  secondaryButtonText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  footer: {
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: "center",
    letterSpacing: 1.2,
    marginTop: 15,
  },
});
