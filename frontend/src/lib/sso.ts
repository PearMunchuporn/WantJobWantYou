import { useSyncExternalStore } from "react";
import type { Info } from "./types";

const NAMES: Record<string, string> = { google: "Google" };

const MESSAGES: Record<string, string> = {
  cancelled: "login was cancelled. You can try again or use your email.",
  expired: "login took too long. Please try again.",
  failed: "login did not work. Please try again.",
  no_email: "did not give us a verified email. Please register with your email.",
  not_ready: "login is not set up yet. Please use your email.",
};

function subscribe() {
  return () => {};
}

export function useSsoResult() {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  const params = new URLSearchParams(search);
  const result = params.get("sso") ?? "";
  const name = NAMES[params.get("provider") ?? ""] ?? "The";
  return {
    done: result === "done",
    error: MESSAGES[result] ? `${name} ${MESSAGES[result]}` : "",
  };
}

export function getSsoInfo(email: string): Info | undefined {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith("sso_name="));
  if (!cookie) return undefined;
  const saved = JSON.parse(decodeURIComponent(cookie.slice("sso_name=".length)));
  if (saved.email !== email) return undefined;
  return {
    first_name: saved.first_name.slice(0, 40),
    middle_name: "",
    last_name: saved.last_name.slice(0, 40),
    country: "",
    phone: "",
    phone_country: "",
  };
}