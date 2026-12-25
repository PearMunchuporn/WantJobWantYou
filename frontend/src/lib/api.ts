import type { Tokens } from "./types";

type Options = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
};

let token = "";
let expiresAt = 0;
let refreshing: Promise<Tokens> | null = null;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public retryAfter = 0,
  ) {
    super(message);
  }
}

export function setTokens(tokens: Tokens | null) {
  token = tokens?.access_token ?? "";
  expiresAt = tokens ? Date.now() + tokens.expires_in * 1000 : 0;
}

export function csrfToken() {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith("csrf_token="));
  return cookie ? cookie.slice("csrf_token=".length) : "";
}

export function errorText(error: unknown) {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

async function toError(response: Response) {
  const data = await response.json().catch(() => null);
  const detail = data?.detail;
  let message = "The server is not available. Please try again.";
  if (typeof detail === "string") message = detail;
  if (Array.isArray(detail) && detail[0]?.msg) message = detail[0].msg.replace("Value error, ", "");
  return new ApiError(response.status, message, Number(response.headers.get("Retry-After") ?? 0));
}

async function send(path: string, { method = "GET", body, headers }: Options = {}) {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { ...(body && !isForm ? { "Content-Type": "application/json" } : {}), ...headers },
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "No connection. Please check your internet and try again.");
  }
  if (!response.ok) throw await toError(response);
  return response;
}

async function toData<T>(response: Response): Promise<T> {
  return response.status === 204 ? (undefined as T) : response.json();
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  return toData<T>(await send(path, options));
}

export function refresh() {
  refreshing ??= api<Tokens>("/auth/refresh", {
    method: "POST",
    headers: { "X-CSRF-Token": csrfToken() },
  })
    .then((tokens) => {
      setTokens(tokens);
      return tokens;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function authSend(path: string, options: Options = {}) {
  if (Date.now() > expiresAt - 10_000) await refresh();
  return send(path, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  });
}

export async function authApi<T>(path: string, options: Options = {}): Promise<T> {
  return toData<T>(await authSend(path, options));
}

export async function authFile(path: string): Promise<Blob> {
  return (await authSend(path)).blob();
}