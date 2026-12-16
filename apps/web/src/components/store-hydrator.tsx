"use client";

import { useEffect } from "react";
import { useShopStore } from "@/lib/shop-store";

const LEGACY_KEYS = ["zoolander-cart"];

/**
 * Loads persisted demo state from localStorage after the first render, so the
 * server HTML and the initial client render are identical (no hydration
 * warnings). On a first visit nothing is stored and the seeded demo data
 * (cart items + orders #101, #91, #10) stays in place. Also keeps several
 * open tabs in sync.
 */
export function StoreHydrator() {
  useEffect(() => {
    try {
      for (const key of LEGACY_KEYS) window.localStorage.removeItem(key);
    } catch {
      // Storage blocked (e.g. private browsing / restricted iframe) — continue with in-memory fallback.
    }
    void useShopStore.persist.rehydrate();

    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === useShopStore.persist.getOptions().name) {
        void useShopStore.persist.rehydrate();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
