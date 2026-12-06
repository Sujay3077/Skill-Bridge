"use client";

import { useSyncExternalStore } from "react";
import {
  EMPTY_SNAPSHOT,
  STORAGE_CHANGE_EVENT,
  STORAGE_KEYS,
  readSnapshot,
  type SkillBridgeSnapshot,
} from "@/lib/storage";

let cachedSignature = "";
let cachedSnapshot: SkillBridgeSnapshot = EMPTY_SNAPSHOT;

function getRawSignature(): string {
  if (typeof window === "undefined") return "";
  try {
    return [
      window.localStorage.getItem(STORAGE_KEYS.profile) ?? "",
      window.localStorage.getItem(STORAGE_KEYS.recommendResult) ?? "",
      window.localStorage.getItem(STORAGE_KEYS.roadmapsByRole) ?? "",
      window.localStorage.getItem(STORAGE_KEYS.progressByRole) ?? "",
      window.localStorage.getItem(STORAGE_KEYS.demoMode) ?? "",
    ].join("|");
  } catch {
    return "";
  }
}

function getClientSnapshot(): SkillBridgeSnapshot {
  const sig = getRawSignature();
  if (sig === cachedSignature) {
    return cachedSnapshot;
  }
  cachedSignature = sig;
  cachedSnapshot = readSnapshot();
  return cachedSnapshot;
}

function getServerSnapshot(): SkillBridgeSnapshot {
  return EMPTY_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith("skillbridge_v1_")) {
      callback();
    }
  };
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

const subscribeNoop = () => () => {};

export function useSkillBridgeStore() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  return {
    ...snapshot,
    hydrated,
  };
}
