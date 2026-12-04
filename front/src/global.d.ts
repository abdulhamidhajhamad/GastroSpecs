import type { routing } from "@/i18n/routing";
import type messages from "./messages/en.json";

/** Type-safe translation keys: a missing or misspelled key fails the build. */
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}

/** Meta Pixel (loaded only after cookie consent, see shared/analytics). Always call it as `window.fbq?.(...)`. */
declare global {
  type MetaPixelFn = {
    (command: "init", pixelId: string): void;
    (command: "track", event: string, params?: Record<string, string | number>): void;
    (command: "consent", action: "grant" | "revoke"): void;
    (command: "set", setting: "autoConfig", enabled: boolean, pixelId: string): void;
  };

  interface Window {
    fbq?: MetaPixelFn;
  }
}
