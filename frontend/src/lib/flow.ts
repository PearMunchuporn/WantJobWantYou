import { useSyncExternalStore } from "react";
import type { Info } from "./types";

export type Flow = {
  email?: string;
  info?: Info;
  next?: string;
  notice?: string;
  termsVersion?: string;
};

const KEY = "auth-flow";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read() {
  return sessionStorage.getItem(KEY) ?? "{}";
}

export function getFlow(): Flow {
  return JSON.parse(read());
}

export function updateFlow(changes: Flow) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...getFlow(), ...changes }));
  listeners.forEach((listener) => listener());
}

export function clearFlow() {
  sessionStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

export function useFlow(): Flow | null {
  const text = useSyncExternalStore(subscribe, read, () => null);
  return text === null ? null : JSON.parse(text);
}