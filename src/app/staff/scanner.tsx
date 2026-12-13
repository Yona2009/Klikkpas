
import { useState } from "react";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Camera,
  CameraOff,
  Flashlight,
  Keyboard,
  ScanLine,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react-native";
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
import { COLORS } from "../../constants";

export default function StaffScannerScreen() {
  const router = useRouter();
  const [manualCode, setManualCode] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);

  const handleManualValidation = () => {
    if (!manualCode.trim()) {
      Alert.alert("Missing Code", "Please enter a ticket code first.");
      return;
    }

    Alert.alert(
      "Scanner Preview",
      "Manual ticket validation is not connected to the server yet. No ticket has been validated."
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={21} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>QR Scanner</Text>
            <Text style={styles.headerSubtitle}>STAFF VALIDATION</Text>
          </View>

          <View style={styles.secureBadge}>
            <ShieldCheck size={18} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.eventInfo}>
          <View style={styles.eventIcon}>
            <Ticket size={19} color={COLORS.primary} />
          </View>

          <View style={styles.eventTextContainer}>
            <Text style={styles.eventName}>Concert Experience</Text>
            <Text style={styles.eventSubtitle}>
              Demo event · Gate not assigned
            </Text>
          </View>

          <View style={styles.demoBadge}>
            <Text style={styles.demoBadgeText}>DEMO</Text>
          </View>
        </View>

        <View style={styles.scannerSection}>
          <View style={styles.scannerHeading}>
            <Text style={styles.scannerTitle}>
              Scan Attendee Ticket
            </Text>
            <Text style={styles.scannerDescription}>
              Position the ticket QR code inside the frame.
            </Text>
          </View>

          <View style={styles.cameraArea}>
            <View style={styles.cameraPlaceholder}>
              <CameraOff size={38} color={COLORS.textMuted} />
              <Text style={styles.cameraPlaceholderTitle}>
                Camera Preview
              </Text>
              <Text style={styles.cameraPlaceholderDescription}>
                Camera integration will be added in the next stage.
              </Text>
            </View>

            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>

            <View style={styles.scanLabel}>
              <ScanLine size={15} color={COLORS.primary} />
              <Text style={styles.scanLabelText}>
                QR SCANNING AREA
              </Text>
            </View>
          </View>

          <View style={styles.instruction}>
            <View style={styles.instructionIcon}>
              <Camera size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.instructionText}>
              Make sure the QR code is clear and fully visible within the
              scanning frame.
            </Text>
          </View>
        </View>

        <View style={styles.controls}>
          <Pressable
            style={[
              styles.controlButton,
              flashEnabled && styles.controlButtonActive,
            ]}
            onPress={() => setFlashEnabled(!flashEnabled)}
          >
            <Flashlight
              size={20}
              color={
                flashEnabled ? COLORS.primary : COLORS.textSecondary
              }
            />
            <Text style={styles.controlText}>
              Flash {flashEnabled ? "On" : "Off"}
            </Text>
          </Pressable>

          <Pressable
            style={styles.controlButton}
            onPress={() => setShowManualInput(!showManualInput)}
          >
            {showManualInput ? (
              <X size={20} color={COLORS.textSecondary} />
            ) : (
              <Keyboard size={20} color={COLORS.textSecondary} />
            )}
            <Text style={styles.controlText}>
              {showManualInput ? "Close" : "Enter Code"}
            </Text>
          </Pressable>
        </View>

        {showManualInput && (
          <View style={styles.manualCard}>
            <Text style={styles.manualTitle}>
              Enter Ticket Code
            </Text>
            <Text style={styles.manualDescription}>
              Enter the booking or ticket code manually.
            </Text>

            <TextInput
              value={manualCode}
              onChangeText={setManualCode}
              placeholder="e.g. KLP-2026-0001"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="characters"
              style={styles.manualInput}
            />

            <Pressable
              style={styles.validateButton}
              onPress={handleManualValidation}
            >
              <Text style={styles.validateButtonText}>
                Validate Ticket
              </Text>
            </Pressable>
          </View>
        )}

        <View style={styles.bottomNotice}>
          <ShieldCheck size={17} color={COLORS.textMuted} />
          <Text style={styles.bottomNoticeText}>
            Ticket verification requires a secure server connection.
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 115,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 14,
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
    letterSpacing: 1.5,
    marginTop: 4,
  },
  secureBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: "center",
    justifyContent: "center",
  },
  eventInfo: {
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
  },
  eventIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(214,180,106,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  eventTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  eventName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  eventSubtitle: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  demoBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "rgba(214,180,106,0.12)",
  },
  demoBadgeText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  scannerSection: {
    paddingHorizontal: 20,
    paddingTop: 26,
  },
  scannerHeading: {
    alignItems: "center",
    marginBottom: 23,
  },
  scannerTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
  },
  scannerDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
  },
  cameraArea: {
    width: "100%",
    aspectRatio: 1,
    maxHeight: 310,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#101010",
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraPlaceholder: {
    alignItems: "center",
    paddingHorizontal: 30,
  },
  cameraPlaceholderTitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 13,
  },
  cameraPlaceholderDescription: {
    color: COLORS.textMuted,
    fontSize: 10,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 7,
  },
  scanFrame: {
    position: "absolute",
    width: "65%",
    aspectRatio: 1,
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: COLORS.primary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 9,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 9,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 9,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 9,
  },
  scanLabel: {
    position: "absolute",
    bottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  scanLabelText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  instruction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    marginTop: 20,
  },
  instructionIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "rgba(214,180,106,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  instructionText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 16,
  },
  controls: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 12,
  },
  controlButton: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  controlButtonActive: {
    borderColor: COLORS.borderGold,
    backgroundColor: "rgba(214,180,106,0.08)",
  },
  controlText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  manualCard: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  manualTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },
  manualDescription: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 5,
  },
  manualInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    color: COLORS.text,
    paddingHorizontal: 13,
    marginTop: 14,
    fontSize: 12,
  },
  validateButton: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  validateButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: "800",
  },
  bottomNotice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  bottomNoticeText: {
    color: COLORS.textMuted,
    fontSize: 9,
    textAlign: "center",
  },
});