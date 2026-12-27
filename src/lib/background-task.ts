import { BackgroundTaskResult, registerTaskAsync } from "expo-background-task";
import { defineTask } from "expo-task-manager";

import { backUpIfDue } from "@/lib/auto-backup";
import { localToday } from "@/modules/billing";
import { refreshWidgets } from "@/modules/widgets";

// what: the name the first version registered; keeping it reuses that registration instead of adding a second task.
const TASK_NAME = "madues-refresh-widgets";
const EVERY_MINUTES = 6 * 60;

// why: a widget keeps its last snapshot and a weekly backup needs a run while the app stays closed.
defineTask(TASK_NAME, async () => {
  try {
    await refreshWidgets();
    await backUpIfDue(localToday(new Date()));
    return BackgroundTaskResult.Success;
  } catch {
    return BackgroundTaskResult.Failed;
  }
});

export const scheduleBackgroundWork = () => registerTaskAsync(TASK_NAME, { minimumInterval: EVERY_MINUTES });
