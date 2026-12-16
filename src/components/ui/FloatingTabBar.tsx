
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ComponentRef, RefObject } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Compass,
  Home,
  Ticket,
  User,
  LayoutDashboard,
  ScanLine,
  History as HistoryIcon,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";

type TabRoute = {
  key: string;
  name: string;
};

type TabBarProps = {
  state: {
    index: number;
    routes: TabRoute[];
  };
  descriptors: Record<
    string,
    {
      options: {
        title?: string;
      };
    }
  >;
  emitter: {
    emit: (options: any) => any;
  };
  navigateToTab: (routeKey: string) => void;
  blurTarget: RefObject<ComponentRef<typeof View> | null>;
};

const T = {
  gold: "#D4AF37",
  goldLight: "#F5D77A",
  secondary: "rgba(235,235,245,0.65)",
  borderGold: "rgba(212,175,55,0.48)",
  glassTop: "rgba(255,255,255,0.22)",
};

const ICONS: Record<string, LucideIcon> = {
  // Customer
  index: Home,
  explore: Compass,
  tickets: Ticket,
  profile: User,

  // Staff
  dashboard: LayoutDashboard,
  scanner: ScanLine,
  "scan-history": HistoryIcon,
};

function TabItem({
  label,
  Icon,
  focused,
  onPress,
}: {
  label: string;
  Icon: LucideIcon;
  focused: boolean;
  onPress: () => void;
}) {
  const pop = useRef(new Animated.Value(1)).current;
  const didMount = useRef(false);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }

    if (!focused) return;

    pop.setValue(0.78);

    Animated.spring(pop, {
      toValue: 1,
      friction: 5,
      tension: 240,
      useNativeDriver: true,
    }).start();
  }, [focused, pop]);

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      style={styles.item}
    >
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <Icon
          size={18}
          strokeWidth={focused ? 2.2 : 1.7}
          color={focused ? T.goldLight : T.secondary}
        />
      </Animated.View>

      <Text style={[styles.label, focused && styles.labelActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  blurTarget,
}: TabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);

  const count = state.routes.length;
  const slot = count > 0 ? Math.max(0, (width - 12) / count) : 0;

  const pillX = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;
  const sheen = useRef(new Animated.Value(0)).current;
  const didMount = useRef(false);

  useEffect(() => {
    if (slot <= 0) return;

    Animated.spring(pillX, {
      toValue: state.index * slot,
      friction: 8,
      tension: 110,
      useNativeDriver: true,
    }).start();
  }, [state.index, slot, pillX]);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }

    wobble.stopAnimation();
    wobble.setValue(0);

    Animated.sequence([
      Animated.timing(wobble, {
        toValue: 1,
        duration: 140,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(wobble, {
        toValue: 0,
        friction: 4,
        tension: 170,
        useNativeDriver: true,
      }),
    ]).start();

    sheen.stopAnimation();
    sheen.setValue(0);

    Animated.timing(sheen, {
      toValue: 1,
      duration: 850,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [state.index, wobble, sheen]);

  const sheenX = sheen.interpolate({
    inputRange: [0, 1],
    outputRange: [-140, width + 140],
  });

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        {
          paddingBottom: insets.bottom + 10,
        },
      ]}
    >
      <View style={styles.shadowHost}>
        <View
          style={styles.bar}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        >
          {/* Background */}
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: "rgba(8,8,14,0.94)",
              },
            ]}
          />

          {/* Dark glass tint */}
          <View pointerEvents="none" style={styles.tint} />

          {/* Glass gradient */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(255,255,255,0.08)",
              "rgba(255,255,255,0.025)",
              "rgba(212,175,55,0.035)",
            ]}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Moving sheen */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.sheen,
              {
                transform: [{ translateX: sheenX }],
              },
            ]}
          >
            <LinearGradient
              colors={[
                "rgba(255,255,255,0)",
                "rgba(255,255,255,0.18)",
                "rgba(255,255,255,0)",
              ]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>

          {/* Active tab indicator */}
          {slot > 0 && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.pill,
                {
                  width: Math.max(0, slot - 6),
                  transform: [
                    {
                      translateX: pillX,
                    },
                    {
                      scaleX: wobble.interpolate({
                        inputRange: [-1, 0, 1],
                        outputRange: [0.92, 1, 1.12],
                        extrapolate: "clamp",
                      }),
                    },
                    {
                      scaleY: wobble.interpolate({
                        inputRange: [-1, 0, 1],
                        outputRange: [1.07, 1, 0.92],
                        extrapolate: "clamp",
                      }),
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={[
                  "rgba(212,175,55,0.36)",
                  "rgba(212,175,55,0.14)",
                  "rgba(212,175,55,0.06)",
                ]}
                style={StyleSheet.absoluteFill}
              />

              <LinearGradient
                colors={[
                  "rgba(255,255,255,0.35)",
                  "rgba(255,255,255,0)",
                ]}
                style={styles.pillShine}
              />
            </Animated.View>
          )}

          {/* Tab navigation */}
          {state.routes.map((route, index) => {
            const focused = state.index === index;

            const label =
              descriptors[route.key]?.options.title ?? route.name;

            const Icon = ICONS[route.name] ?? Home;

            return (
              <TabItem
                key={route.key}
                label={label}
                Icon={Icon}
                focused={focused}
                onPress={() => {
                  const event = emitter.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });

                  if (!focused && !event?.defaultPrevented) {
                    navigateToTab(route.key);
                  }
                }}
              />
            );
          })}

          {/* Top rim */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(255,255,255,0)",
              "rgba(255,255,255,0.28)",
              "rgba(255,255,255,0)",
            ]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.topRim}
          />

          {/* Gold bottom rim */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(212,175,55,0)",
              "rgba(212,175,55,0.3)",
              "rgba(212,175,55,0)",
            ]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.bottomRim}
          />

          {/* Glass outline */}
          <View pointerEvents="none" style={styles.outline} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 0,
  },

  shadowHost: {
    borderRadius: 32,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: {
      width: 0,
      height: 14,
    },
    elevation: 16,
  },

  bar: {
    height: 68,
    borderRadius: 32,
    overflow: "hidden",
    padding: 6,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderTopColor: T.glassTop,
    backgroundColor: "rgba(8,8,14,0.12)",
  },

  tint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(8,8,14,0.10)",
  },

  sheen: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: 120,
  },

  pill: {
    position: "absolute",
    top: 6,
    bottom: 6,
    left: 9,
    borderRadius: 26,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: T.borderGold,
  },

  pillShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
  },

  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  label: {
    color: T.secondary,
    fontSize: 9,
    fontWeight: "600",
  },

  labelActive: {
    color: T.goldLight,
    fontWeight: "700",
  },

  topRim: {
    position: "absolute",
    top: 0,
    left: 28,
    right: 28,
    height: 1,
  },

  bottomRim: {
    position: "absolute",
    bottom: 0,
    left: 28,
    right: 28,
    height: 1,
  },

  outline: {
    ...StyleSheet.absoluteFill,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
});