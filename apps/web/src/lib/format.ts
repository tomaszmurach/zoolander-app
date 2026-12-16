/**
 * Deterministic Polish formatters. They avoid Intl so server- and
 * client-rendered markup is always identical (no hydration mismatches).
 */

const NBSP = "\u00A0";

/** 6000 → "60,00 zł", 123456 → "1 234,56 zł". */
export function formatPrice(grosze: number): string {
  const sign = grosze < 0 ? "−" : "";
  const abs = Math.abs(Math.round(grosze));
  const zl = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const gr = (abs % 100).toString().padStart(2, "0");
  return `${sign}${zl},${gr}${NBSP}zł`;
}

/** Polish plural form: pluralPl(3, "produkt", "produkty", "produktów") → "produkty". */
export function pluralPl(count: number, one: string, few: string, many: string): string {
  if (count === 1) return one;
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
}

/** 5 → "5 mies.", 12 → "1 rok", 24 → "2 lata", 60 → "5 lat". */
export function formatAge(months: number): string {
  if (months < 12) return `${months}${NBSP}mies.`;
  const years = Math.floor(months / 12);
  return `${years}${NBSP}${pluralPl(years, "rok", "lata", "lat")}`;
}

/** 0.9 → "0,9 kg". */
export function formatWeight(kg: number): string {
  return `${kg.toFixed(1).replace(".", ",")}${NBSP}kg`;
}

/** Percentage saved, rounded: (7499 → 6000) → 20. */
export function discountPercent(originalGrosze: number, priceGrosze: number): number {
  return Math.round((1 - priceGrosze / originalGrosze) * 100);
}

const MONTHS_GENITIVE = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

/** Reads the wall-clock parts straight from an ISO string (timezone-independent). */
function parseIsoParts(iso: string): DateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso);
  if (!match) throw new Error(`Invalid ISO date: ${iso}`);
  const [, y, mo, d, h = "0", mi = "0"] = match;
  return { year: Number(y), month: Number(mo), day: Number(d), hour: Number(h), minute: Number(mi) };
}

/** "2026-12-15T10:24:00+01:00" → "15 grudnia 2026". */
export function formatDate(iso: string): string {
  const { year, month, day } = parseIsoParts(iso);
  return `${day} ${MONTHS_GENITIVE[month - 1]} ${year}`;
}

/** "2026-12-15T10:24:00+01:00" → "15.12.2026, 10:24". */
export function formatDateTime(iso: string): string {
  const { year, month, day, hour, minute } = parseIsoParts(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(day)}.${p(month)}.${year}, ${p(hour)}:${p(minute)}`;
}
