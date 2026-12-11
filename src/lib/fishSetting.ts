"use client";

import { useSyncExternalStore } from "react";

// Whether the swimming fish background is on. Shared by the navbar button and the background.
// It always starts off when the website is opened and is not saved between visits.

const listeners = new Set<() => void>();
let enabled = false;

const getSnapshot = () => enabled;
const getServerSnapshot = () => false;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function setFishEnabled(value: boolean) {
  enabled = value;
  listeners.forEach((listener) => listener());
}

export function useFishEnabled() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
