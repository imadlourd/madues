import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { localToday } from "@/modules/billing";

export const useToday = () => {
  const [today, setToday] = useState(() => localToday(new Date()));

  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") setToday(localToday(new Date()));
    });
    return () => {
      subscription.remove();
    };
  }, []);

  return today;
};
