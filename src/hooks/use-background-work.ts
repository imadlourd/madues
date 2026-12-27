import { observable } from "@legendapp/state";
import { useObserve } from "@legendapp/state/react";
import { useEffect } from "react";
import { AppState } from "react-native";

import { backUpIfDue } from "@/lib/auto-backup";
import { scheduleBackgroundWork } from "@/lib/background-task";
import { localToday } from "@/modules/billing";
import { refreshWidgets } from "@/modules/widgets";
import { settings$ } from "@/stores/settings-store";
import { subscriptions$ } from "@/stores/subscriptions-store";

const SETTLE_MS = 800;

const opened$ = observable(0);

export const useBackgroundWork = () => {
  useEffect(() => {
    void scheduleBackgroundWork();
    void backUpIfDue(localToday(new Date()));
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") opened$.set(count => count + 1);
    });
    return () => {
      subscription.remove();
    };
  }, []);

  useObserve(event => {
    opened$.get();
    subscriptions$.byId.get();
    settings$.get();
    // why: a price typed digit by digit changes the store many times a second; draw the widgets once it settles.
    const timer = setTimeout(() => {
      void refreshWidgets();
    }, SETTLE_MS);
    event.onCleanup = () => {
      clearTimeout(timer);
    };
  });
};
