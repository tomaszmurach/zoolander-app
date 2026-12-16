import type { ComponentType, MouseEventHandler, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface NavItem {
  href: string;
  label: string;
  /** Icon element (e.g. a lucide-react icon). */
  icon?: ReactNode;
  /** Numeric badge (e.g. cart item count). Hidden when 0 or undefined. */
  badge?: number;
  /** Extra path prefixes that should also mark this item active (e.g. "/zwierzeta" for Sklep). */
  matchPrefixes?: string[];
}

export interface NavLinkProps {
  href: string;
  className?: string;
  children?: ReactNode;
  "aria-current"?: "page";
  "aria-label"?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

/** Link component used by navigation (pass Next.js `Link` from the app). */
export type NavLinkComponent = ComponentType<NavLinkProps>;

export function DefaultNavLink(props: NavLinkProps) {
  return <a {...props} />;
}

function matchesPrefix(pathname: string, prefix: string): boolean {
  if (prefix === "/") return pathname === "/";
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Whether a nav item should be highlighted for the current pathname. */
export function isNavItemActive(item: NavItem, pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return [item.href, ...(item.matchPrefixes ?? [])].some((p) => matchesPrefix(pathname, p));
}

export function formatBadgeCount(count: number): string {
  return count > 9 ? "9+" : String(count);
}

export function CountBadge({ count, className }: { count?: number; className?: string }) {
  if (!count || count <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-charcoal px-1",
        "font-sans text-[0.625rem] leading-none font-bold text-white tabular-nums ring-2 ring-surface",
        className,
      )}
    >
      {formatBadgeCount(count)}
    </span>
  );
}

/** Screen-reader suffix announcing a badge count, e.g. ", 3 produkty". */
export function badgeLabel(count?: number): string {
  if (!count || count <= 0) return "";
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  const word =
    count === 1
      ? "produkt"
      : lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)
        ? "produkty"
        : "produktów";
  return `, ${count} ${word}`;
}
