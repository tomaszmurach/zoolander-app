/**
 * Pure checkout logic: pricing, validation and order creation.
 * No React, no storage — easy to reason about and reuse.
 */

import {
  DELIVERY_METHODS,
  PROMO_CODES,
  STORE_INFO,
  getCatalogItemById,
  getPickupLocation,
  type Animal,
  type CatalogItem,
  type CustomerDetails,
  type DeliveryMethodId,
  type Order,
  type OrderLine,
  type PaymentMethodId,
} from "@/data/mockData";

export const MAX_PRODUCT_QUANTITY = 99;

/** Locker used for orders without an animal that already lives in a box. */
export const DEFAULT_LOCKER = "05";

export interface CartLine {
  itemId: string;
  quantity: number;
}

/* -------------------------------------------------------------------------- */
/* Lines & totals                                                             */
/* -------------------------------------------------------------------------- */

export function maxQuantityFor(item: CatalogItem | undefined): number {
  if (!item) return 0;
  if (item.kind === "animal") return item.status === "dostepny" ? 1 : 0;
  return MAX_PRODUCT_QUANTITY;
}

export interface ResolvedLine {
  itemId: string;
  quantity: number;
  item: CatalogItem;
  unitPriceGrosze: number;
  totalGrosze: number;
  maxQuantity: number;
}

/** Joins cart lines with catalog data; unknown, unavailable or non-positive items are dropped and quantities clamped. */
export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines.flatMap((line) => {
    const item = getCatalogItemById(line.itemId);
    const maxQuantity = maxQuantityFor(item);
    if (!item || maxQuantity === 0) return [];
    const quantity = Math.min(maxQuantity, Math.floor(line.quantity));
    if (!Number.isFinite(quantity) || quantity <= 0) return [];
    return [
      {
        itemId: line.itemId,
        quantity,
        item,
        unitPriceGrosze: item.priceGrosze,
        totalGrosze: item.priceGrosze * quantity,
        maxQuantity,
      },
    ];
  });
}

export interface AppliedPromo {
  code: string;
  percentOff: number;
  label: string;
}

export interface Totals {
  itemCount: number;
  subtotal: number;
  discount: number;
  /** `null` while no delivery method has been chosen yet. */
  delivery: number | null;
  total: number;
  promo: AppliedPromo | null;
}

export function getPromo(code: string | null | undefined): AppliedPromo | null {
  if (!code) return null;
  const promo = PROMO_CODES[code];
  return promo ? { code, ...promo } : null;
}

export function computeTotals(
  lines: CartLine[],
  promoCode: string | null,
  deliveryMethod: DeliveryMethodId | null,
): Totals {
  const resolved = resolveLines(lines);
  const subtotal = resolved.reduce((sum, l) => sum + l.totalGrosze, 0);
  const itemCount = resolved.reduce((sum, l) => sum + l.quantity, 0);
  const promo = getPromo(promoCode);
  const discount = promo ? Math.round((subtotal * promo.percentOff) / 100) : 0;
  const delivery = deliveryMethod ? DELIVERY_METHODS[deliveryMethod].priceGrosze : null;
  return { itemCount, subtotal, discount, delivery, total: subtotal - discount + (delivery ?? 0), promo };
}

/* -------------------------------------------------------------------------- */
/* Delivery                                                                   */
/* -------------------------------------------------------------------------- */

/** Animals that cannot travel through Zwierzakomat (e.g. birds picked up in store). */
export function zwierzakomatBlockers(lines: CartLine[]): Animal[] {
  return resolveLines(lines)
    .map((l) => l.item)
    .filter((item): item is Animal => item.kind === "animal" && item.pickup.type === "sklep");
}

export function formatCustomerAddress(customer: CustomerDetails): string {
  return `${customer.street}, ${customer.postalCode} ${customer.city}`;
}

export function deliveryAddress(
  method: DeliveryMethodId,
  customer: CustomerDetails,
  pickupLocationId: string,
): string {
  switch (method) {
    case "zwierzakomat": {
      const location = getPickupLocation(pickupLocationId);
      return location ? `${location.address}, ${location.city}` : "";
    }
    case "odbior-w-sklepie":
      return `${STORE_INFO.address}, ${STORE_INFO.city}`;
    case "dostawa-do-mieszkania":
      return formatCustomerAddress(customer);
  }
}

/* -------------------------------------------------------------------------- */
/* Customer validation                                                        */
/* -------------------------------------------------------------------------- */

export type CustomerErrors = Partial<Record<keyof CustomerDetails, string>>;

export function validateCustomer(customer: CustomerDetails): CustomerErrors {
  const errors: CustomerErrors = {};
  if (customer.fullName.trim().length < 3) errors.fullName = "Podaj imię i nazwisko.";
  if (customer.street.trim().length < 3) errors.street = "Podaj ulicę i numer domu.";
  if (!/^\d{2}-\d{3}$/.test(customer.postalCode.trim())) errors.postalCode = "Kod pocztowy w formacie 00-000.";
  if (customer.city.trim().length < 2) errors.city = "Podaj miejscowość.";
  return errors;
}

/** Keeps digits only and inserts the dash: "01111" → "01-111". */
export function formatPostalCode(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 5);
  return digits.length > 2 ? `${digits.slice(0, 2)}-${digits.slice(2)}` : digits;
}

/* -------------------------------------------------------------------------- */
/* Orders                                                                     */
/* -------------------------------------------------------------------------- */

/** ISO-8601 with the browser's local offset, e.g. "2026-12-16T14:05:00+01:00". */
export function toLocalIso(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  return (
    `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}` +
    `T${p(date.getHours())}:${p(date.getMinutes())}:00${sign}${p(Math.floor(abs / 60))}:${p(abs % 60)}`
  );
}

function addDaysAt(date: Date, days: number, hour: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

export function nextOrderId(orders: Pick<Order, "id">[]): string {
  const max = orders.reduce((m, o) => Math.max(m, Number.parseInt(o.id, 10) || 0), 0);
  return String(max + 1);
}

export interface BuildOrderInput {
  id: string;
  now: Date;
  lines: CartLine[];
  promoCode: string | null;
  customer: CustomerDetails;
  deliveryMethod: DeliveryMethodId;
  pickupLocationId: string;
  paymentMethod: PaymentMethodId;
}

export function buildOrder(input: BuildOrderInput): Order | null {
  const resolved = resolveLines(input.lines);
  if (resolved.length === 0) return null;

  const totals = computeTotals(input.lines, input.promoCode, input.deliveryMethod);
  const orderLines: OrderLine[] = resolved.map(({ item, quantity, unitPriceGrosze }) => ({
    itemId: item.id,
    kind: item.kind,
    name: item.name,
    variant: item.kind === "product" ? item.variant : item.species,
    quantity,
    unitPriceGrosze,
    image: item.image,
  }));

  let lockerNumber: string | undefined;
  if (input.deliveryMethod === "zwierzakomat") {
    const resident = resolved
      .map((l) => l.item)
      .find(
        (item): item is Animal =>
          item.kind === "animal" &&
          item.pickup.type === "zwierzakomat" &&
          item.pickup.locationId === input.pickupLocationId,
      );
    lockerNumber = resident?.pickup.type === "zwierzakomat" ? resident.pickup.lockerNumber : DEFAULT_LOCKER;
  }

  const estimate =
    input.deliveryMethod === "odbior-w-sklepie"
      ? addDaysAt(input.now, 1, 10)
      : input.deliveryMethod === "zwierzakomat"
        ? addDaysAt(input.now, 2, 12)
        : addDaysAt(input.now, 2, 16);

  return {
    id: input.id,
    createdAt: toLocalIso(input.now),
    status: "w-przygotowaniu",
    estimatedAt: toLocalIso(estimate),
    customer: { ...input.customer },
    delivery: {
      method: input.deliveryMethod,
      locationId: input.deliveryMethod === "zwierzakomat" ? input.pickupLocationId : undefined,
      lockerNumber,
      address: deliveryAddress(input.deliveryMethod, input.customer, input.pickupLocationId),
    },
    payment: input.paymentMethod,
    lines: orderLines,
    promoCode: totals.promo?.code,
    discountGrosze: totals.discount,
    deliveryGrosze: totals.delivery ?? 0,
  };
}
