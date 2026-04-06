import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { TamaguiProvider, Theme, YStack } from "tamagui";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { DailyEventModal } from "../components/events/DailyEventModal";
import { useAuthStore } from "../src/auth/auth.store";
import { dailyEventsService } from "../src/events/events.service";
import { tamaguiConfig } from "../tamagui.config";
import { usePushNotifications } from "../hooks/usePushNotifications";

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const scheme = useColorScheme();

  const { status, init } = useAuthStore();
  usePushNotifications();

  useEffect(() => {
    init().then(() => {
      // Bootstrap daily events after auth init
      dailyEventsService.init();
    });
  }, []);

  useEffect(() => {
    if (status === "loading") return;

    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)";

    if (status === "authenticated" && inAuthGroup) {
      router.replace("/(tabs)/crew");
    }

    if (status === "unauthenticated" && inTabsGroup) {
      router.replace("/(auth)/login");
    }
  }, [status, segments]);

  if (status === "loading") {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <TamaguiProvider config={tamaguiConfig}>
      <Theme name="dark">
        <YStack f={1} backgroundColor="$background">
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="add-competition" options={{ presentation: 'modal' }} />
            <Stack.Screen name="add-member" options={{ presentation: 'modal' }} />
            <Stack.Screen name="user-details" />
          </Stack>
          <DailyEventModal />
        </YStack>
      </Theme>
    </TamaguiProvider>
  );
}
