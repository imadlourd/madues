import { Directory, File } from "expo-file-system";

import { backupFileName, writeBackup } from "@/modules/backup";
import { daysBetween, type IsoDate } from "@/modules/billing";
import { settings$, settingsActions } from "@/stores/settings-store";
import { subscriptions$ } from "@/stores/subscriptions-store";

const MIME = "application/json";
const KEEP = 4;
const EVERY_DAYS = 7;
const PREFIX = backupFileName("").replace(".json", "");

export const pickBackupFolder = async () => {
  try {
    return (await Directory.pickDirectoryAsync()).uri;
  } catch {
    return null;
  }
};

const backupsIn = (folder: Directory) =>
  folder
    .list()
    .filter((entry): entry is File => entry instanceof File && entry.name.startsWith(PREFIX))
    .sort((a, b) => b.name.localeCompare(a.name));

const writeTo = async (folderUri: string, today: IsoDate) => {
  const folder = new Directory(folderUri);
  const name = backupFileName(today);
  for (const old of backupsIn(folder)) if (old.name === name) old.delete();
  const file = folder.createFile(name, MIME);
  await file.write(writeBackup({ settings: settings$.peek(), subscriptions: subscriptions$.byId.peek() }, new Date()));
  for (const old of backupsIn(folder).slice(KEEP)) old.delete();
};

export const backUpIfDue = async (today: IsoDate) => {
  const { folder, lastOn } = settings$.autoBackup.peek();
  if (folder === null || (lastOn !== null && daysBetween(lastOn, today) < EVERY_DAYS)) return;
  try {
    await writeTo(folder, today);
    settingsActions.backupWritten(today);
  } catch {
    settingsActions.backupFailed();
  }
};
