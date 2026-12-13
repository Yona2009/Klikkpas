
import { Stack, usePathname } from "expo-router";
import { View } from "react-native";
import { StaffBottomNav } from "../../components/ui/StaffBottomNav";

const NAVBAR_PAGES = [
  "/staff/dashboard",
  "/staff/scanner",
  "/staff/scan-history",
  "/staff/profile",
];

export default function StaffLayout() {
  const pathname = usePathname();

  const showBottomNav = NAVBAR_PAGES.includes(pathname);

  return (
    <View style={{ flex: 1, backgroundColor: "#080808" }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: "#080808",
          },
        }}
      />

      {showBottomNav && <StaffBottomNav />}
    </View>
  );
}
