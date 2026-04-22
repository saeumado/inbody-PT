import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useAuthBootstrap, useNotificationLifecycle } from "../hooks/useAuth";
import { queryClient } from "../lib/queryClient";
import { useAuthStore } from "../store/authStore";
import { colors } from "../constants/theme";

function RootNavigator() {
  const isReady = useAuthStore((state) => state.isReady);
  useAuthBootstrap();
  useNotificationLifecycle();

  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <RootNavigator />
    </QueryClientProvider>
  );
}
