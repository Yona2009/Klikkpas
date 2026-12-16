
import { useRef } from "react";
import { View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { BlurTargetView } from "expo-blur";
import type { ComponentRef } from "react";
import { FloatingTabBar } from "@/components/ui/FloatingTabBar";

const STAFF_TAB_NAMES = [
  "dashboard",
  "scanner",
  "scan-history",
  "profile",
] as const;

function isStaffTab(name: string) {
  return STAFF_TAB_NAMES.some((tabName) => tabName === name);
}

export default function StaffLayout() {
  const blurTargetRef = useRef<ComponentRef<typeof View>>(null);
  const router = useRouter();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#080808",
      }}
    >
      <BlurTargetView
        ref={blurTargetRef}
        style={{
          flex: 1,
          backgroundColor: "#080808",
        }}
      >
        <Tabs
          screenOptions={{
            headerShown: false,
            sceneStyle: {
              backgroundColor: "#080808",
            },
          }}
          tabBar={(props) => {
            const activeRoute = props.state.routes[props.state.index];

            if (!activeRoute || !isStaffTab(activeRoute.name)) {
              return null;
            }

            const visibleRoutes = props.state.routes.filter((route) =>
              isStaffTab(route.name)
            );

            const visibleState = {
              ...props.state,
              routes: visibleRoutes,
              index: visibleRoutes.findIndex(
                (route) => route.key === activeRoute.key
              ),
            };

            const visibleDescriptors = Object.fromEntries(
              visibleRoutes.map((route) => [
                route.key,
                props.descriptors[route.key],
              ])
            );

            return (
              <FloatingTabBar
                state={visibleState}
                descriptors={visibleDescriptors}
                emitter={{
                  emit: () => ({
                    defaultPrevented: false,
                  }),
                }}
                navigateToTab={(routeKey) => {
                  const targetRoute = visibleRoutes.find(
                    (route) => route.key === routeKey
                  );

                  if (targetRoute) {
                    router.navigate(
                      `/staff/${targetRoute.name}` as never
                    );
                  }
                }}
                blurTarget={blurTargetRef}
              />
            );
          }}
        >
          <Tabs.Screen
            name="dashboard"
            options={{ title: "Dashboard" }}
          />

          <Tabs.Screen
            name="scanner"
            options={{ title: "Scanner" }}
          />

          <Tabs.Screen
            name="scan-history"
            options={{ title: "History" }}
          />

          <Tabs.Screen
            name="profile"
            options={{ title: "Profile" }}
          />

          <Tabs.Screen name="application-status" options={{ href: null }} />
          <Tabs.Screen name="gate-management" options={{ href: null }} />
          <Tabs.Screen name="login" options={{ href: null }} />
          <Tabs.Screen name="redemption" options={{ href: null }} />
          <Tabs.Screen name="register" options={{ href: null }} />
          <Tabs.Screen name="scan-result" options={{ href: null }} />
        </Tabs>
      </BlurTargetView>
    </View>
  );
}