import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermissions() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  return finalStatus === 'granted';
}

export async function scheduleTaskNotifications(
  taskId: string,
  title: string,
  startTime?: number,
  endTime?: number
): Promise<string[]> {
  const notificationIds: string[] = [];

  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return [];

  const now = Date.now();

  if (startTime && startTime > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task Started!',
        body: title,
        sound: true,
      },
      trigger: new Date(startTime),
    });
    notificationIds.push(id);
  }

  if (endTime && endTime > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task Ended!',
        body: title,
        sound: true,
      },
      trigger: new Date(endTime),
    });
    notificationIds.push(id);
  }

  return notificationIds;
}

export async function cancelTaskNotifications(notificationIds: string[]) {
  for (const id of notificationIds) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}
