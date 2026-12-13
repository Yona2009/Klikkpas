
import { Stack } from "expo-router";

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
