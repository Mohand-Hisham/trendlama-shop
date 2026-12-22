import type { StateStorage } from "zustand/middleware";

/** Browser storage that falls back to memory when it is blocked (private mode, strict settings). */
export const safeStorage = (kind: "localStorage" | "sessionStorage") => (): StateStorage => {
  try {
    const storage = window[kind];
    const probe = "__trendlama__";
    storage.setItem(probe, probe);
    storage.removeItem(probe);
    return storage;
  } catch {
    const memory = new Map<string, string>();
    return {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => void memory.set(key, value),
      removeItem: (key) => void memory.delete(key),
    };
  }
};
