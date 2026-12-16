import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import {
  CountBadge,
  DefaultNavLink,
  badgeLabel,
  isNavItemActive,
  type NavItem,
  type NavLinkComponent,
} from "./nav-shared";
import { Wordmark } from "./wordmark";

export interface NavbarProps {
  items: NavItem[];
  /** Current pathname, used to highlight the active item. */
  pathname?: string | null;
  /** Link component, e.g. Next.js `Link`. Defaults to a plain <a>. */
  LinkComponent?: NavLinkComponent;
  /** Brand element; defaults to the ZOOLANDER 2.0 wordmark. */
  brand?: ReactNode;
  brandHref?: string;
  /** Slot between the brand and nav links (e.g. a search field). */
  search?: ReactNode;
  className?: string;
}

/**
 * Sticky top bar. The brand and `search` slot render at all widths;
 * the link list is shown from `md` up (mobile uses `BottomNav`).
 */
export function Navbar({
  items,
  pathname,
  LinkComponent = DefaultNavLink,
  brand,
  brandHref = "/",
  search,
  className,
}: NavbarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md supports-[backdrop-filter]:bg-surface/80",
        className,
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:gap-8 lg:px-8">
        <LinkComponent
          href={brandHref}
          aria-label="ZOOLANDER 2.0 — strona główna"
          className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
        >
          {brand ?? <Wordmark size="md" />}
        </LinkComponent>

        {search ? <div className="flex min-w-0 flex-1 justify-end md:justify-center">{search}</div> : <div className="flex-1" />}

        <nav aria-label="Nawigacja główna" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => {
              const active = isNavItemActive(item, pathname);
              return (
                <li key={item.href}>
                  <LinkComponent
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    aria-label={`${item.label}${badgeLabel(item.badge)}`}
                    className={cn(
                      "relative inline-flex h-10 items-center gap-2 rounded-full px-4 font-sans text-sm font-medium transition-colors duration-150",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal",
                      "[&_svg]:size-[1.125rem]",
                      active
                        ? "bg-charcoal text-white"
                        : "text-ink-muted hover:bg-surface-soft hover:text-ink",
                    )}
                  >
                    {item.icon && <span aria-hidden="true" className="flex">{item.icon}</span>}
                    {item.label}
                    <CountBadge
                      count={item.badge}
                      className={active ? "bg-surface text-charcoal ring-charcoal" : undefined}
                    />
                  </LinkComponent>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
