import {
  addNotificationResponseReceivedListener,
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  clearLastNotificationResponse,
  dismissNotificationAsync,
  getLastNotificationResponse,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  SchedulableTriggerInputTypes,
  setNotificationCategoryAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationResponse,
} from "expo-notifications";
import { Platform } from "react-native";

import type { DueKind } from "@/modules/billing";
import type { ReminderAction } from "@/stores/subscriptions-store";

const CHANNEL_ID = "reminders";
const PAYMENT_CATEGORY = "payment";
const TRIAL_CATEGORY = "trial";
const RENEWAL_CATEGORY = "renewal";

setNotificationHandler({
  handleNotification: () =>
    Promise.resolve({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const ensureChannel = async (name: string) => {
  if (Platform.OS !== "android") return;
  await setNotificationChannelAsync(CHANNEL_ID, { name, importance: AndroidImportance.HIGH });
};

export interface ActionLabels {
  paid: string;
  kept: string;
  open: string;
  keep: string;
  cancel: string;
}

const ensureCategories = async (labels: ActionLabels) => {
  const foreground = { opensAppToForeground: true };
  const open = { identifier: "open", buttonTitle: labels.open, options: foreground };
  await Promise.all([
    setNotificationCategoryAsync(PAYMENT_CATEGORY, [
      { identifier: "paid", buttonTitle: labels.paid, options: foreground },
      open,
    ]),
    setNotificationCategoryAsync(TRIAL_CATEGORY, [
      { identifier: "kept", buttonTitle: labels.kept, options: foreground },
      open,
    ]),
    setNotificationCategoryAsync(RENEWAL_CATEGORY, [
      { identifier: "keep", buttonTitle: labels.keep, options: foreground },
      { identifier: "cancel", buttonTitle: labels.cancel, options: foreground },
    ]),
  ]);
};

export const requestReminderPermission = async () => {
  const current = await getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await requestPermissionsAsync()).granted;
};

export interface ReminderNotice {
  body: string;
  at: Date;
  subscriptionId: string;
  paymentDate: string;
  kind: NoticeKind;
}

export type NoticeKind = DueKind | "renewal";

const CATEGORY: Record<NoticeKind, string> = {
  payment: PAYMENT_CATEGORY,
  trialEnd: TRIAL_CATEGORY,
  renewal: RENEWAL_CATEGORY,
};

const schedule = async (
  title: string,
  channelName: string,
  labels: ActionLabels,
  notices: readonly ReminderNotice[]
) => {
  await cancelAllScheduledNotificationsAsync();
  if (notices.length === 0) return;
  const permission = await getPermissionsAsync();
  if (!permission.granted) return;
  await Promise.all([ensureChannel(channelName), ensureCategories(labels)]);
  await Promise.all(
    notices.map(notice =>
      scheduleNotificationAsync({
        content: {
          title,
          body: notice.body,
          categoryIdentifier: CATEGORY[notice.kind],
          data: { subscriptionId: notice.subscriptionId, paymentDate: notice.paymentDate },
        },
        trigger: { type: SchedulableTriggerInputTypes.DATE, date: notice.at, channelId: CHANNEL_ID },
      })
    )
  );
};

let queue: Promise<void> = Promise.resolve();

export const replaceReminders = (
  title: string,
  channelName: string,
  labels: ActionLabels,
  notices: readonly ReminderNotice[]
) => {
  queue = queue.then(() => schedule(title, channelName, labels, notices)).catch(() => undefined);
  return queue;
};

export interface ReminderAnswer {
  action: ReminderAction;
  subscriptionId: string;
  paymentDate: string;
}

const REMINDER_ACTIONS: readonly string[] = ["paid", "kept", "keep", "cancel"] satisfies ReminderAction[];

const isReminderAction = (action: string): action is ReminderAction => REMINDER_ACTIONS.includes(action);

const answerOf = (response: NotificationResponse): ReminderAnswer | null => {
  const action = response.actionIdentifier;
  if (!isReminderAction(action)) return null;
  const data = response.notification.request.content.data ?? {};
  const { subscriptionId, paymentDate } = data;
  if (typeof subscriptionId !== "string" || typeof paymentDate !== "string") return null;
  return { action, subscriptionId, paymentDate };
};

export const listenToReminderAnswers = (onAnswer: (answer: ReminderAnswer) => void) => {
  const handle = (response: NotificationResponse | null) => {
    const answer = response === null ? null : answerOf(response);
    if (answer === null || response === null) return;
    onAnswer(answer);
    void dismissNotificationAsync(response.notification.request.identifier);
  };
  const subscription = addNotificationResponseReceivedListener(handle);
  handle(getLastNotificationResponse());
  clearLastNotificationResponse();
  return () => {
    subscription.remove();
  };
};
