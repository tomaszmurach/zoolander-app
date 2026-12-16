import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  DELIVERY_METHODS,
  DEMO_CUSTOMER,
  MAIN_PICKUP_LOCATION,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PROMO_CODES,
  SEED_ORDERS,
  getCatalogItemById,
  getPickupLocation,
  type CustomerDetails,
  type DeliveryMethodId,
  type Order,
  type PaymentMethodId,
} from "@/data/mockData";
import { buildOrder, maxQuantityFor, nextOrderId, resolveLines, type CartLine } from "./checkout";

export type { CartLine } from "./checkout";

/** Cart contents on a first visit (and after "Resetuj demo"). */
export const SEED_CART: readonly CartLine[] = [
  { itemId: "pr-karma-pies-kurczak", quantity: 1 },
  { itemId: "pr-zabawka-sznur", quantity: 1 },
  { itemId: "pr-pasta-do-zebow", quantity: 1 },
];

interface ShopData {
  lines: CartLine[];
  promoCode: string | null;
  customer: CustomerDetails;
  deliveryMethod: DeliveryMethodId;
  pickupLocationId: string;
  paymentMethod: PaymentMethodId;
  orders: Order[];
}

export type PromoResult =
  | { ok: true; code: string; percentOff: number }
  | { ok: false; error: "empty" | "invalid"; code: string };

interface ShopActions {
  /** Adds an item; animals are unique, so their quantity is capped at 1. */
  addItem: (itemId: string, quantity?: number) => void;
  setQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  applyPromoCode: (code: string) => PromoResult;
  removePromoCode: () => void;
  updateCustomer: (patch: Partial<CustomerDetails>) => void;
  setDeliveryMethod: (method: DeliveryMethodId) => void;
  setPickupLocation: (locationId: string) => void;
  setPaymentMethod: (method: PaymentMethodId) => void;
  /** Creates an order from the cart, stores it and empties the cart. */
  placeOrder: (now?: Date) => Order | null;
  /** Restores the seeded demo state. */
  resetDemo: () => void;
}

export type ShopState = ShopData & ShopActions;

function initialData(): ShopData {
  return {
    lines: SEED_CART.map((l) => ({ ...l })),
    promoCode: null,
    customer: { ...DEMO_CUSTOMER },
    deliveryMethod: "zwierzakomat",
    pickupLocationId: MAIN_PICKUP_LOCATION.id,
    paymentMethod: "blik",
    orders: SEED_ORDERS.map((o) => ({ ...o })),
  };
}

const clampQuantity = (itemId: string, quantity: number) =>
  Math.max(0, Math.min(maxQuantityFor(getCatalogItemById(itemId)), Math.floor(quantity)));

/**
 * Resilient localStorage wrapper: tolerates SSR, blocked storage (SecurityError),
 * full quota (QuotaExceededError) and corrupted JSON so `rehydrate()` always completes.
 */
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(name);
      if (raw === null) return null;
      JSON.parse(raw);
      return raw;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota / privacy errors; in-memory state stays usable for the session.
    }
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage errors.
    }
  },
};

function sanitizePersistedState(persisted: unknown, fallback: ShopData): Partial<ShopData> {
  if (!persisted || typeof persisted !== "object") return {};
  const data = persisted as Record<string, unknown>;
  const patch: Partial<ShopData> = {};

  if (Array.isArray(data.lines)) {
    const validLines: CartLine[] = [];
    for (const entry of data.lines) {
      if (
        entry &&
        typeof entry === "object" &&
        typeof (entry as Record<string, unknown>).itemId === "string" &&
        typeof (entry as Record<string, unknown>).quantity === "number"
      ) {
        const { itemId, quantity } = entry as CartLine;
        const clamped = clampQuantity(itemId, quantity);
        if (clamped > 0) validLines.push({ itemId, quantity: clamped });
      }
    }
    patch.lines = validLines;
  }

  if (data.promoCode === null || (typeof data.promoCode === "string" && data.promoCode in PROMO_CODES)) {
    patch.promoCode = data.promoCode;
  }

  if (data.customer && typeof data.customer === "object") {
    const c = data.customer as Record<string, unknown>;
    patch.customer = {
      fullName: typeof c.fullName === "string" ? c.fullName : fallback.customer.fullName,
      street: typeof c.street === "string" ? c.street : fallback.customer.street,
      postalCode: typeof c.postalCode === "string" ? c.postalCode : fallback.customer.postalCode,
      city: typeof c.city === "string" ? c.city : fallback.customer.city,
    };
  }

  if (typeof data.deliveryMethod === "string" && data.deliveryMethod in DELIVERY_METHODS) {
    patch.deliveryMethod = data.deliveryMethod as DeliveryMethodId;
  }

  if (typeof data.pickupLocationId === "string" && getPickupLocation(data.pickupLocationId)) {
    patch.pickupLocationId = data.pickupLocationId;
  }

  if (typeof data.paymentMethod === "string" && data.paymentMethod in PAYMENT_METHOD_LABELS) {
    patch.paymentMethod = data.paymentMethod as PaymentMethodId;
  }

  if (Array.isArray(data.orders)) {
    const isoDate = /^\d{4}-\d{2}-\d{2}/;
    const validOrders = data.orders.filter(
      (o): o is Order =>
        Boolean(o) &&
        typeof o === "object" &&
        typeof (o as Order).id === "string" &&
        typeof (o as Order).createdAt === "string" &&
        isoDate.test((o as Order).createdAt) &&
        typeof (o as Order).estimatedAt === "string" &&
        isoDate.test((o as Order).estimatedAt) &&
        typeof (o as Order).status === "string" &&
        (o as Order).status in ORDER_STATUS_LABELS &&
        Boolean((o as Order).customer) &&
        Array.isArray((o as Order).lines) &&
        Boolean((o as Order).delivery) &&
        (o as Order).delivery.method in DELIVERY_METHODS &&
        (o as Order).payment in PAYMENT_METHOD_LABELS,
    );
    patch.orders = validOrders;
  }

  return patch;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      addItem: (itemId, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.itemId === itemId);
          const next = clampQuantity(itemId, (existing?.quantity ?? 0) + quantity);
          if (next === 0) return state;
          return {
            lines: existing
              ? state.lines.map((l) => (l.itemId === itemId ? { ...l, quantity: next } : l))
              : [...state.lines, { itemId, quantity: next }],
          };
        }),

      setQuantity: (itemId, quantity) =>
        set((state) => {
          const next = clampQuantity(itemId, quantity);
          return {
            lines:
              next === 0
                ? state.lines.filter((l) => l.itemId !== itemId)
                : state.lines.map((l) => (l.itemId === itemId ? { ...l, quantity: next } : l)),
          };
        }),

      removeItem: (itemId) => set((state) => ({ lines: state.lines.filter((l) => l.itemId !== itemId) })),

      applyPromoCode: (raw) => {
        const code = raw.trim().toUpperCase();
        if (!code) return { ok: false, error: "empty", code };
        const promo = PROMO_CODES[code];
        if (!promo) return { ok: false, error: "invalid", code };
        set({ promoCode: code });
        return { ok: true, code, percentOff: promo.percentOff };
      },

      removePromoCode: () => set({ promoCode: null }),

      updateCustomer: (patch) => set((state) => ({ customer: { ...state.customer, ...patch } })),
      setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),
      setPickupLocation: (pickupLocationId) => set({ pickupLocationId }),
      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),

      placeOrder: (now = new Date()) => {
        const state = get();
        const order = buildOrder({
          id: nextOrderId(state.orders),
          now,
          lines: state.lines,
          promoCode: state.promoCode,
          customer: state.customer,
          deliveryMethod: state.deliveryMethod,
          pickupLocationId: state.pickupLocationId,
          paymentMethod: state.paymentMethod,
        });
        if (!order) return null;
        set({ orders: [order, ...state.orders], lines: [], promoCode: null });
        return order;
      },

      resetDemo: () => set(initialData()),
    }),
    {
      name: "zoolander-demo",
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state): ShopData => ({
        lines: state.lines,
        promoCode: state.promoCode,
        customer: state.customer,
        deliveryMethod: state.deliveryMethod,
        pickupLocationId: state.pickupLocationId,
        paymentMethod: state.paymentMethod,
        orders: state.orders,
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...sanitizePersistedState(persistedState, initialData()),
      }),
      // Rehydrated manually after mount (see StoreHydrator), so the server HTML
      // and the first client render are always identical.
      skipHydration: true,
    },
  ),
);

/* -------------------------------------------------------------------------- */
/* Selectors & hooks                                                          */
/* -------------------------------------------------------------------------- */

export const selectCartCount = (state: ShopState) =>
  resolveLines(state.lines).reduce((sum, l) => sum + l.quantity, 0);

export const selectIsInCart = (itemId: string) => (state: ShopState) => state.lines.some((l) => l.itemId === itemId);

const subscribeHydration = (onChange: () => void) => {
  const unsubscribeStart = useShopStore.persist.onHydrate(onChange);
  const unsubscribeFinish = useShopStore.persist.onFinishHydration(onChange);
  return () => {
    unsubscribeStart();
    unsubscribeFinish();
  };
};

/**
 * `false` on the server and during the first client render, `true` once the
 * persisted state has been loaded. Gate store-dependent UI on it.
 */
export function useShopHydrated(): boolean {
  return useSyncExternalStore(subscribeHydration, () => useShopStore.persist.hasHydrated(), () => false);
}
