import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";

const MIME = "application/json";

export const shareBackupFile = async (name: string, text: string, dialogTitle: string) => {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(text);
  await shareAsync(file.uri, { mimeType: MIME, dialogTitle });
};

export const pickBackupText = async () => {
  const picked = await File.pickFileAsync({ mimeTypes: [MIME, "text/plain", "application/octet-stream"] });
  return picked.canceled ? null : picked.result.text();
};
