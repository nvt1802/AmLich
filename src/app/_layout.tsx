import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { syncAllEventNotifications } from '../core/notifications/scheduler';
import { useEventStore } from '../store/useEventStore';
import { useAppTheme, useSettingsStore } from '../store/useSettingsStore';

export default function RootLayout() {
  const theme = useAppTheme();
  const events = useEventStore((s) => s.events);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const defaultRemindTime = useSettingsStore((s) => s.defaultRemindTime);

  useEffect(() => {
    void syncAllEventNotifications(
      events,
      notificationsEnabled,
      defaultRemindTime
    );
  }, [events, notificationsEnabled, defaultRemindTime]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: theme.surface },
            headerTintColor: theme.text,
            contentStyle: { backgroundColor: theme.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="day-detail"
            options={{
              presentation: 'modal',
              title: 'Chi Tiết Ngày & Phong Thủy',
            }}
          />
          <Stack.Screen
            name="event-form"
            options={{
              presentation: 'modal',
              title: 'Sự Kiện Âm / Dương Lịch',
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
