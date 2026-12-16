import { cn } from "../lib/cn";
import {
  CountBadge,
  DefaultNavLink,
  badgeLabel,
  isNavItemActive,
  type NavItem,
  type NavLinkComponent,
} from "./nav-shared";

export interface BottomNavProps {
  items: NavItem[];
  /** Current pathname, used to highlight the active item. */
  pathname?: string | null;
  /** Link component, e.g. Next.js `Link`. Defaults to a plain <a>. */
  LinkComponent?: NavLinkComponent;
  className?: string;
}

/**
 * Fixed mobile tab bar (hidden from `md` up). Pair it with bottom padding on
 * the page content, e.g. `pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0`.
 */
export function BottomNav({
  items,
  pathname,
  LinkComponent = DefaultNavLink,
  className,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Nawigacja mobilna"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-float backdrop-blur-md md:hidden",
        className,
      )}
    >
      <ul className="grid h-16 auto-cols-fr grid-flow-col">
        {items.map((item) => {
          const active = isNavItemActive(item, pathname);
          return (
            <li key={item.href} className="flex">
              <LinkComponent
                href={item.href}
                aria-current={active ? "page" : undefined}
                aria-label={`${item.label}${badgeLabel(item.badge)}`}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-1 font-sans text-[0.6875rem] font-medium transition-colors duration-150",
                  "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-charcoal",
                  active ? "text-ink" : "text-ink-muted hover:text-ink",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-0 h-0.5 w-8 rounded-b-full bg-charcoal transition-opacity duration-150",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <span className="relative flex [&_svg]:size-[1.375rem]" aria-hidden="true">
                  {item.icon}
                  <CountBadge count={item.badge} className="absolute -top-1.5 -right-2.5" />
                </span>
                <span className={cn(active && "font-semibold")}>{item.label}</span>
              </LinkComponent>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
