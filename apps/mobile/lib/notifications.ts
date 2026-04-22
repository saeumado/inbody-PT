import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import type { NotificationRegistrationResponse, SessionLogStats, WeeklyProgram } from "@fitcore/types";
import { api } from "./api";

export const NOTIFICATION_TYPES = {
  TRAINING_REMINDER: "training_reminder",
  REST_DAY: "rest_day",
  SCAN_REMINDER: "scan_reminder",
  STREAK_ALERT: "streak_alert",
  MILESTONE: "milestone"
} as const;

type NotificationType = (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

const weekdays: Record<WeeklyProgram["weeklyStructure"][number]["day"], number> = {
  Monday: 2,
  Tuesday: 3,
  Wednesday: 4,
  Thursday: 5,
  Friday: 6,
  Saturday: 7,
  Sunday: 1
};

let notificationsInitialized = false;

export function initializeNotifications() {
  if (notificationsInitialized) {
    return;
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false
    })
  });

  notificationsInitialized = true;
}

export async function registerPushTokenIfAvailable() {
  initializeNotifications();

  if (!Device.isDevice) {
    return { status: "unsupported" as const, pushToken: null };
  }

  const permissions = await Notifications.getPermissionsAsync();
  let finalStatus = permissions.status;

  if (finalStatus !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested.status;
  }

  if (finalStatus !== "granted") {
    return { status: "denied" as const, pushToken: null };
  }

  try {
    const deviceToken = await Notifications.getDevicePushTokenAsync();
    const pushToken = `${deviceToken.type}:${deviceToken.data}`;
    const { data } = await api.post<NotificationRegistrationResponse>("/notifications/register", { pushToken });
    return { status: "registered" as const, pushToken: data.pushToken };
  } catch {
    return { status: "error" as const, pushToken: null };
  }
}

export async function scheduleProgramNotifications(program: WeeklyProgram | null, stats?: SessionLogStats | null) {
  if (!program) {
    await cancelNotificationsByTypes([
      NOTIFICATION_TYPES.TRAINING_REMINDER,
      NOTIFICATION_TYPES.REST_DAY,
      NOTIFICATION_TYPES.STREAK_ALERT
    ]);
    return;
  }

  await cancelNotificationsByTypes([
    NOTIFICATION_TYPES.TRAINING_REMINDER,
    NOTIFICATION_TYPES.REST_DAY,
    NOTIFICATION_TYPES.STREAK_ALERT
  ]);

  for (const day of program.weeklyStructure) {
    if (day.isRest) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Rest day reminder",
          body: day.restDaySuggestion ?? "Light walk or stretching recommended.",
          data: { type: NOTIFICATION_TYPES.REST_DAY, day: day.day }
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          weekday: weekdays[day.day],
          hour: 9,
          minute: 0,
          repeats: true
        }
      });
      continue;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Training reminder",
        body: `${day.sessionName} | ${day.focusArea}`,
        data: { type: NOTIFICATION_TYPES.TRAINING_REMINDER, day: day.day }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        weekday: weekdays[day.day],
        hour: 8,
        minute: 0,
        repeats: true
      }
    });
  }

  await scheduleStreakAlerts(program, stats?.activityDates ?? []);
}

export async function scheduleScanReminder(scanDate: string | Date | null) {
  await cancelNotificationsByTypes([NOTIFICATION_TYPES.SCAN_REMINDER]);

  if (!scanDate) {
    return;
  }

  const source = typeof scanDate === "string" ? new Date(scanDate) : new Date(scanDate);
  const triggerDate = new Date(source);
  triggerDate.setDate(triggerDate.getDate() + 13);
  triggerDate.setHours(9, 0, 0, 0);

  if (triggerDate.getTime() <= Date.now()) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time for your InBody scan",
      body: "It has been 13 days since your last upload. Add a fresh scan to regenerate your plan.",
      data: { type: NOTIFICATION_TYPES.SCAN_REMINDER }
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate
    }
  });
}

export async function cancelTodayStreakAlert() {
  const today = formatLocalDate(new Date());
  await cancelNotificationsMatching((request) => {
    const data = request.content.data as { type?: string; targetDate?: string };
    return data.type === NOTIFICATION_TYPES.STREAK_ALERT && data.targetDate === today;
  });
}

export async function maybeScheduleMilestoneNotification(totalSessions: number) {
  if (totalSessions === 0 || totalSessions % 10 !== 0) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Milestone reached",
      body: `You have completed ${totalSessions} sessions. Keep the streak alive.`,
      data: { type: NOTIFICATION_TYPES.MILESTONE, totalSessions }
    },
    trigger: null
  });
}

async function scheduleStreakAlerts(program: WeeklyProgram, activityDates: string[]) {
  const trainingDays = new Set(
    program.weeklyStructure.filter((day) => !day.isRest).map((day) => day.day)
  );
  const completedDays = new Set(activityDates);

  for (let offset = 0; offset < 14; offset += 1) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + offset);
    targetDate.setHours(20, 0, 0, 0);
    const dayName = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(
      targetDate
    ) as WeeklyProgram["weeklyStructure"][number]["day"];
    const dateKey = formatLocalDate(targetDate);

    if (!trainingDays.has(dayName) || completedDays.has(dateKey) || targetDate.getTime() <= Date.now()) {
      continue;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Streak alert",
        body: "No session logged yet today. Finish strong and save your workout.",
        data: {
          type: NOTIFICATION_TYPES.STREAK_ALERT,
          targetDate: dateKey
        }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: targetDate
      }
    });
  }
}

async function cancelNotificationsByTypes(types: NotificationType[]) {
  const set = new Set(types);
  await cancelNotificationsMatching((request) => {
    const data = request.content.data as { type?: string };
    return data.type ? set.has(data.type as NotificationType) : false;
  });
}

async function cancelNotificationsMatching(
  predicate: (request: Notifications.NotificationRequest) => boolean
) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((entry) => predicate(entry))
      .map((entry) => Notifications.cancelScheduledNotificationAsync(entry.identifier))
  );
}

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
