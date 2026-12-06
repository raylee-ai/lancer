import { useSyncExternalStore } from "react";

import type { UiLocale } from "./types";

const UI_LOCALE_STORAGE_KEY = "lancer:ui-locale:v1";
const listeners = new Set<() => void>();

function isUiLocale(value: unknown): value is UiLocale {
  return value === "zh-CN" || value === "en";
}

function readStoredLocale(): UiLocale | null {
  try {
    if (typeof window === "undefined") return null;
    const stored = window.localStorage.getItem(UI_LOCALE_STORAGE_KEY);
    return isUiLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

function defaultUiLocale(): UiLocale {
  // Existing frontend tests query English accessible names; keep Vitest on English by default.
  return import.meta.env.MODE === "test" ? "en" : "zh-CN";
}

function syncDocumentLang(locale: UiLocale): void {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = locale;
  }
}

let currentLocale: UiLocale = readStoredLocale() ?? defaultUiLocale();
syncDocumentLang(currentLocale);

export function getUiLocale(): UiLocale {
  return currentLocale;
}

export function setUiLocale(locale: UiLocale): void {
  if (currentLocale === locale) {
    syncDocumentLang(locale);
    return;
  }
  currentLocale = locale;
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(UI_LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
  syncDocumentLang(locale);
  for (const listener of listeners) {
    listener();
  }
}

export function resetUiLocale(): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(UI_LOCALE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access failures.
  }
  const next = defaultUiLocale();
  currentLocale = next;
  syncDocumentLang(next);
  for (const listener of listeners) {
    listener();
  }
}

function subscribeUiLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useUiLocale(): UiLocale {
  return useSyncExternalStore(subscribeUiLocale, getUiLocale, getUiLocale);
}
