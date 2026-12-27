import { router } from "expo-router";

// why: a screen opened from a widget or a notification on a cold start has nothing behind it to go back to.
export const leaveScreen = () => {
  if (router.canGoBack()) router.back();
  else router.replace("/");
};
