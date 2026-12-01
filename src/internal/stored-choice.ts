import type { ChoicePersistence } from "../persistence.js";

function readCookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  const entry = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
}

function writeCookie(name: string, value: string, maxAge = 31_536_000) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  // biome-ignore lint/suspicious/noDocumentCookie: This synchronous fallback works in browsers without the Cookie Store API.
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

/** The saved choice, or null when there is none or storage is blocked. */
export function readStoredChoice(
  persistence: ChoicePersistence,
): string | null {
  try {
    if (persistence.type === "localStorage") {
      return window.localStorage.getItem(persistence.key);
    }
    if (persistence.type === "cookie") return readCookie(persistence.name);
  } catch {
    return null;
  }
  return null;
}

/** Saves the choice; a blocked storage leaves it applied for this page only. */
export function saveStoredChoice(
  persistence: ChoicePersistence,
  value: string,
) {
  try {
    if (persistence.type === "localStorage") {
      window.localStorage.setItem(persistence.key, value);
      if (persistence.cookie) writeCookie(persistence.cookie, value);
    } else if (persistence.type === "cookie") {
      writeCookie(persistence.name, value, persistence.maxAge);
    }
  } catch {
    // The choice still applies for this page when storage is unavailable.
  }
}
