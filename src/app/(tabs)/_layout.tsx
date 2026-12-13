
import { useRef } from "react";
import { View } from "react-native";
import { Tabs } from "expo-router";
import { BlurTargetView } from "expo-blur";
import type { ComponentRef } from "react";
import { FloatingTabBar } from "@/components/ui/FloatingTabBar";

export default function TabsLayout() {
  const blurTargetRef = useRef<ComponentRef<typeof View>>(null);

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
          tabBar={(props) => (
            <FloatingTabBar
              {...props}
              blurTarget={blurTargetRef}
            />
          )}
        >
          <Tabs.Screen name="index" options={{ title: "Home" }} />
          <Tabs.Screen name="explore" options={{ title: "Explore" }} />
          <Tabs.Screen name="tickets" options={{ title: "Tickets" }} />
          <Tabs.Screen name="profile" options={{ title: "Profile" }} />
        </Tabs>
      </BlurTargetView>
    </View>
  );
}