
import { Pressable, StyleSheet, Text, View } from "react-native";
import { usePathname, useRouter } from "expo-router";
import {
  LayoutDashboard,
  ScanLine,
  History,
  UserRound,
} from "lucide-react-native";
import { COLORS } from "../../constants";

const menus = [
  {
    label: "Dashboard",
    route: "/staff/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Scanner",
    route: "/staff/scanner",
    icon: ScanLine,
  },
  {
    label: "History",
    route: "/staff/scan-history",
    icon: History,
  },
  {
    label: "Profile",
    route: "/staff/profile",
    icon: UserRound,
  },
];

export function StaffBottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {menus.map((menu) => {
        const active = pathname === menu.route;
        const Icon = menu.icon;

        return (
          <Pressable
            key={menu.route}
            style={styles.menu}
            onPress={() => router.replace(menu.route as never)}
          >
            <Icon
              size={21}
              color={active ? COLORS.primary : COLORS.textMuted}
              strokeWidth={active ? 2.5 : 1.8}
            />

            <Text
              style={[
                styles.label,
                active && styles.activeLabel,
              ]}
            >
              {menu.label}
            </Text>

            {active && <View style={styles.indicator} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 12,
    left: 18,
    right: 18,
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    borderRadius: 22,
    paddingHorizontal: 8,
    paddingVertical: 8,
    elevation: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  menu: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 52,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: "700",
  },
  activeLabel: {
    color: COLORS.primary,
  },
  indicator: {
    position: "absolute",
    bottom: -5,
    width: 15,
    height: 3,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
});
