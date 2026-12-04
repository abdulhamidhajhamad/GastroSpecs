"use client";

import { useSyncExternalStore } from "react";

/** Meta Pixel ID. Empty: the pixel and the cookie banner stay off. */
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";

/** Standard events we send. Parameters never contain personal data (no name, email or phone). */
type PixelEvents = {
  PageView: undefined;
  Lead: { content_name: "quote_request" | "contact_message" };
  ViewContent: { content_name: string; content_category: string };
  Contact: undefined;
};

/** Meta's library. <MetaPixel> loads it with next/script once the visitor has accepted cookies. */
export const PIXEL_SCRIPT_URL = "https://connect.facebook.net/en_US/fbevents.js";

type PixelStub = MetaPixelFn & { queue: unknown[][]; callMethod?: (...args: unknown[]) => void; push: unknown; loaded: boolean; version: string };

/**
 * Sets up `window.fbq` (Meta's standard queue: calls wait until the library has loaded), then `init`
 * and the first PageView, once per page load. Only with a pixel ID and after the visitor accepted.
 * Called by the first event as well, so an event sent before the library arrives is queued, not lost.
 */
export function ensurePixel(): boolean {
  if (!META_PIXEL_ID || readConsent() !== "granted") return false;
  if (window.fbq) return true;

  const stub = function (...args: unknown[]) {
    if (stub.callMethod) stub.callMethod(...args);
    else stub.queue.push(args);
  } as PixelStub;
  stub.queue = [];
  stub.push = stub;
  stub.loaded = true;
  stub.version = "2.0";
  window.fbq = stub;
  (window as Window & { _fbq?: PixelStub })._fbq = stub;

  // Only the events we send ourselves: no automatic button-click or page-metadata events from Meta.
  stub("set", "autoConfig", false, META_PIXEL_ID);
  stub("init", META_PIXEL_ID);
  stub("track", "PageView");
  return true;
}

/** Sends a Meta Pixel event. Does nothing unless the visitor has accepted cookies. */
export function track<E extends keyof PixelEvents>(event: E, ...params: PixelEvents[E] extends undefined ? [] : [PixelEvents[E]]) {
  if (ensurePixel()) window.fbq?.("track", event, ...params);
}

/* ---- Cookie consent: stored in localStorage, shared by the banner and the pixel. ---- */

export type Consent = "granted" | "denied";

const STORAGE_KEY = "gs-cookie-consent";
const CHANGE_EVENT = "gs-cookie-consent-change";

function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null; // storage blocked: ask again on every visit, load nothing
  }
}

/** Saves the visitor's choice (null: forget it, so the banner asks again). */
export function setConsent(value: Consent | null) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
  // The pixel script, once loaded, stays on the page: switch its sending on or off with the choice.
  window.fbq?.("consent", value === "granted" ? "grant" : "revoke");
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * The visitor's cookie choice: "granted", "denied", null (not asked yet) or "unknown" during server
 * rendering and hydration, when localStorage can't be read yet.
 */
export function useConsent(): Consent | null | "unknown" {
  return useSyncExternalStore(subscribe, readConsent, () => "unknown");
}
