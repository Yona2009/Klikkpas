
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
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
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { COLORS } from "../../constants";
import {
  checkInTicket,
  findTicketByCode,
  recordScanHistory,
  type StoredTicket,
} from "../../utils/ticketStorage";

type ResultStatus =
  | "loading"
  | "valid"
  | "invalid"
  | "used"
  | "checked_in";

const resultContent = {
  loading: {
    title: "Checking Ticket",
    subtitle: "Please wait while we verify this ticket.",
    description: "Retrieving ticket information.",
    color: COLORS.primary,
    background: "rgba(214,180,106,0.1)",
    icon: Clock3,
    status: "VERIFYING",
    action: "Please Wait",
  },
  valid: {
    title: "Ticket Valid",
    subtitle: "This ticket is eligible for entry.",
    description:
      "The ticket has been found and has not been checked in. Confirm check-in to allow entry.",
    color: COLORS.success,
    background: "rgba(34,197,94,0.1)",
    icon: CheckCircle2,
    status: "VALID TICKET",
    action: "Confirm Check-in",
  },
  invalid: {
    title: "Invalid Ticket",
    subtitle: "This ticket could not be found.",
    description:
      "The entered code does not match any ticket stored in KlikkPas.",
    color: COLORS.danger,
    background: "rgba(239,68,68,0.1)",
    icon: XCircle,
    status: "INVALID TICKET",
    action: "Scan Another Ticket",
  },
  used: {
    title: "Ticket Already Used",
    subtitle: "This ticket has already been checked in.",
    description:
      "This ticket has an existing check-in record and cannot be used again.",
    color: COLORS.warning,
    background: "rgba(245,158,11,0.1)",
    icon: ShieldAlert,
    status: "ALREADY USED",
    action: "Scan Another Ticket",
  },
  checked_in: {
    title: "Check-in Successful",
    subtitle: "The attendee has been successfully checked in.",
    description:
      "This ticket has been marked as used. It cannot be checked in again.",
    color: COLORS.success,
    background: "rgba(34,197,94,0.1)",
    icon: CheckCircle2,
    status: "CHECK-IN COMPLETED",
    action: "Scan Another Ticket",
  },
};

export default function StaffScanResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string }>();

  const code = Array.isArray(params.code)
    ? params.code[0] || ""
    : params.code || "";

  const [status, setStatus] = useState<ResultStatus>("loading");
  const [ticket, setTicket] = useState<StoredTicket | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  useEffect(() => {
    let isActive = true;

    const saveScanRecord = async (
      scanStatus: "Valid" | "Invalid" | "Already Used",
      scannedTicket?: StoredTicket
    ) => {
      try {
        await recordScanHistory({
          code: code.trim(),
          status: scanStatus,
          event: scannedTicket?.title || "Unknown Event",
          category:
            scannedTicket?.ticketCategory ||
            scannedTicket?.category ||
            "-",
          gate: "-",
        });
      } catch (error) {
        console.error("Failed to save scan history:", error);
      }
    };

    const validateTicket = async () => {
      setStatus("loading");
      setTicket(null);

      if (!code.trim()) {
        if (isActive) {
          setStatus("invalid");
        }
        return;
      }

      try {
        const result = await findTicketByCode(code);

        if (!isActive) return;

        if (result.status === "not_found") {
          setStatus("invalid");
          await saveScanRecord("Invalid");
          return;
        }

        setTicket(result.ticket);

        if (result.status === "already_checked_in") {
          setStatus("used");
          await saveScanRecord("Already Used", result.ticket);
        } else {
          setStatus("valid");
          await saveScanRecord("Valid", result.ticket);
        }
      } catch (error) {
        console.error("Ticket validation failed:", error);

        if (isActive) {
          setStatus("invalid");
        }
      }
    };

    validateTicket();

    return () => {
      isActive = false;
    };
  }, [code]);

  const handleCheckIn = async () => {
    if (!ticket || status !== "valid" || isCheckingIn) {
      return;
    }

    setIsCheckingIn(true);

    try {
      const result = await checkInTicket(ticket.id, "Staff");

      if (result.status === "success") {
        setTicket(result.ticket);
        setStatus("checked_in");
        return;
      }

      if (result.status === "already_checked_in") {
        setTicket(result.ticket);
        setStatus("used");

        try {
          await recordScanHistory({
            code: ticket.id,
            status: "Already Used",
            event: ticket.title,
            category:
              ticket.ticketCategory || ticket.category || "-",
            gate: "-",
          });
        } catch (error) {
          console.error("Failed to save scan history:", error);
        }

        Alert.alert(
          "Already Checked In",
          "This ticket has already been used."
        );
        return;
      }

      setStatus("invalid");

      try {
        await recordScanHistory({
          code: ticket.id,
          status: "Invalid",
          event: ticket.title,
          category:
            ticket.ticketCategory || ticket.category || "-",
          gate: "-",
        });
      } catch (error) {
        console.error("Failed to save scan history:", error);
      }

      Alert.alert(
        "Ticket Not Found",
        "This ticket could not be found in local storage."
      );
    } catch (error) {
      console.error("Check-in failed:", error);

      Alert.alert(
        "Check-in Failed",
        "Unable to update the ticket. Please try again."
      );
    } finally {
      setIsCheckingIn(false);
    }
  };

  const result = resultContent[status];
  const ResultIcon = result.icon;

  const handleNext = () => {
    router.replace("/staff/scanner");
  };

  const formatDate = (date?: string) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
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
            <Text style={styles.headerSubtitle}>
              TICKET VERIFICATION
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <ShieldCheck size={20} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.previewNotice}>
          <ShieldCheck size={16} color={COLORS.primary} />
          <Text style={styles.previewNoticeText}>
            LOCAL VALIDATION · Using stored KlikkPas ticket data.
          </Text>
        </View>

        <View style={styles.resultContainer}>
          <View
            style={[
              styles.resultIconContainer,
              { backgroundColor: result.background },
            ]}
          >
            {status === "loading" ? (
              <ActivityIndicator
                size="large"
                color={COLORS.primary}
              />
            ) : (
              <ResultIcon size={48} color={result.color} />
            )}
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

          <Text style={styles.resultSubtitle}>
            {result.subtitle}
          </Text>

          <Text style={styles.resultDescription}>
            {result.description}
          </Text>
        </View>

        {ticket && (
          <View style={styles.ticketCard}>
            <View style={styles.ticketHeader}>
              <View style={styles.ticketIcon}>
                <Ticket size={19} color={COLORS.primary} />
              </View>

              <View style={styles.ticketHeaderText}>
                <Text style={styles.ticketHeading}>
                  Ticket Information
                </Text>

                <Text style={styles.ticketCaption}>
                  CUSTOMER TICKET DATA
                </Text>
              </View>
            </View>

            <View style={styles.ticketDivider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Ticket ID</Text>
              <Text style={styles.detailValue}>{ticket.id}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Event</Text>
              <Text style={styles.detailValue}>{ticket.title}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Artist</Text>
              <Text style={styles.detailValue}>{ticket.artist}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Ticket Category</Text>
              <Text style={styles.detailValue}>
                {ticket.ticketCategory || ticket.category || "Regular"}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Event Date</Text>
              <Text style={styles.detailValue}>{ticket.date || "-"}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>
                {ticket.location || "-"}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Purchase Date</Text>
              <Text style={styles.detailValue}>
                {formatDate(ticket.purchasedAt)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Check-in Status</Text>
              <Text
                style={[
                  styles.detailValue,
                  {
                    color:
                      status === "valid"
                        ? COLORS.success
                        : status === "checked_in"
                          ? COLORS.success
                          : COLORS.warning,
                  },
                ]}
              >
                {status === "valid"
                  ? "Not Checked In"
                  : status === "checked_in"
                    ? "Checked In"
                    : "Already Checked In"}
              </Text>
            </View>

            {ticket.checkedInAt && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Checked In At</Text>
                <Text style={styles.detailValue}>
                  {formatDate(ticket.checkedInAt)}
                </Text>
              </View>
            )}

            {ticket.checkedInBy && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Checked In By</Text>
                <Text style={styles.detailValue}>
                  {ticket.checkedInBy}
                </Text>
              </View>
            )}
          </View>
        )}

        {status === "invalid" && (
          <View style={styles.securityNote}>
            <ShieldAlert size={18} color={COLORS.danger} />
            <Text style={styles.securityText}>
              No matching ticket was found. Do not allow entry using
              this code.
            </Text>
          </View>
        )}

        {(status === "used" || status === "checked_in") && (
          <View style={styles.securityNote}>
            <ShieldAlert size={18} color={COLORS.warning} />
            <Text style={styles.securityText}>
              This ticket already has a check-in record. Duplicate
              entry is not permitted.
            </Text>
          </View>
        )}

        {status === "valid" && (
          <View style={styles.securityNote}>
            <ShieldCheck size={18} color={COLORS.primary} />
            <Text style={styles.securityText}>
              Verify the ticket information before confirming
              attendee check-in.
            </Text>
          </View>
        )}

        {status === "loading" ? (
          <View style={styles.loadingButton}>
            <ActivityIndicator
              size="small"
              color={COLORS.primary}
            />
            <Text style={styles.loadingButtonText}>
              Validating Ticket...
            </Text>
          </View>
        ) : (
          <Pressable
            style={[
              styles.primaryButton,
              status === "valid" && styles.checkInButton,
              isCheckingIn && styles.buttonDisabled,
            ]}
            onPress={status === "valid" ? handleCheckIn : handleNext}
            disabled={isCheckingIn}
          >
            {isCheckingIn ? (
              <ActivityIndicator
                size="small"
                color={COLORS.background}
              />
            ) : status === "valid" ? (
              <CheckCircle2 size={18} color={COLORS.background} />
            ) : (
              <RotateCcw size={18} color={COLORS.background} />
            )}

            <Text style={styles.primaryButtonText}>
              {isCheckingIn
                ? "Processing Check-in..."
                : result.action}
            </Text>
          </Pressable>
        )}

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.replace("/staff/dashboard")}
        >
          <Text style={styles.secondaryButtonText}>
            Back to Dashboard
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          KLIKKPAS STAFF PORTAL · LOCAL VALIDATION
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
  checkInButton: {
    backgroundColor: COLORS.success,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: "800",
  },
  loadingButton: {
    height: 52,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingButtonText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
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