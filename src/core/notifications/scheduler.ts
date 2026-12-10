import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { UserEvent } from '../../types/lunar';
import { buildNotificationQueue } from './lunarNotifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function getNotificationPermissionStatus(): Promise<
  'granted' | 'denied' | 'undetermined'
> {
  if (Platform.OS === 'web') return 'denied';
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Đồng bộ lại toàn bộ hàng đợi thông báo local (tối đa 60 thông báo gần nhất)
 * cho các sự kiện Âm lịch và Dương lịch.
 */
export async function syncAllEventNotifications(
  events: UserEvent[],
  enabled: boolean,
  defaultRemindTime: string = '08:00'
): Promise<number> {
  if (Platform.OS === 'web') return 0;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled || events.length === 0) return 0;

    const status = await getNotificationPermissionStatus();
    if (status !== 'granted') return 0;

    const queue = buildNotificationQueue(
      events,
      new Date(),
      undefined,
      defaultRemindTime
    );
    let scheduledCount = 0;

    for (const item of queue) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: item.title,
          body: item.body,
          sound: true,
          data: {
            eventId: item.eventId,
            solarDate: item.eventSolarDate,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: item.triggerDate,
        },
      });
      scheduledCount += 1;
    }

    return scheduledCount;
  } catch {
    return 0;
  }
}
