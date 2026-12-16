
import * as SystemUI from "expo-system-ui";
import { Stack } from "expo-router";

// Set native root background before rendering the navigator.
void SystemUI.setBackgroundColorAsync("#080808");

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "none",
        contentStyle: {
          backgroundColor: "#080808",
        },
      }}
    >
      <Stack.Screen name="(tabs)" />

      <Stack.Screen name="concert/[id]" />

      {/* Ticket purchase flow */}
      <Stack.Screen
        name="ticket-selection"
        options={{
          animation: "slide_from_right",
        }}
      />

      <Stack.Screen
        name="checkout"
        options={{
          animation: "slide_from_right",
        }}
      />

      <Stack.Screen
        name="payment-method"
        options={{
          animation: "slide_from_right",
        }}
      />
    </Stack>
  );
}