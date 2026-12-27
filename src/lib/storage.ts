import type { ObservableParam } from "@legendapp/state";
import { ObservablePersistMMKV } from "@legendapp/state/persist-plugins/mmkv";
import { syncObservable } from "@legendapp/state/sync";

export const persist = <T>(observable$: ObservableParam<T>, name: string, migrate?: (stored: T) => T) =>
  syncObservable(observable$, {
    persist: { name, plugin: ObservablePersistMMKV, transform: migrate === undefined ? undefined : { load: migrate } },
  });
