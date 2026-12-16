import { buttonClasses, cn } from "@zoolander/ui";
import { Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const STEPS = [
  { href: "/koszyk", label: "Koszyk" },
  { href: "/koszyk/dostawa", label: "Dostawa" },
  { href: "/koszyk/platnosc", label: "Płatność" },
] as const;

export type CheckoutStep = 0 | 1 | 2;

export function CheckoutSteps({ current }: { current: CheckoutStep }) {
  return (
    <nav aria-label="Etapy zamówienia">
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((step, i) => {
          const done = i < current;
          const active = i === current;
          const marker = (
            <>
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  done && "bg-charcoal text-white",
                  active && "bg-charcoal text-white ring-4 ring-charcoal/10",
                  !done && !active && "border border-line bg-surface text-ink-muted",
                )}
              >
                {done ? <Check aria-hidden="true" className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn("text-sm", active ? "font-semibold text-ink" : "text-ink-muted")}>
                {step.label}
              </span>
            </>
          );
          return (
            <li key={step.href} className="flex min-w-0 items-center gap-2 sm:gap-3">
              {done ? (
                <Link
                  href={step.href}
                  className="flex items-center gap-2 rounded-full pr-1 hover:[&>span:last-child]:text-ink hover:[&>span:last-child]:underline"
                >
                  {marker}
                  <span className="sr-only"> (zakończony)</span>
                </Link>
              ) : (
                <span className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
                  {marker}
                </span>
              )}
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className={cn("h-px w-4 sm:w-10", done ? "bg-charcoal" : "bg-line")} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface CheckoutShellProps {
  step: CheckoutStep;
  title: ReactNode;
  description?: ReactNode;
  /** Main column (items, forms). */
  children: ReactNode;
  /** Side column (summary). Stacks under the main column on mobile. */
  aside?: ReactNode;
}

export function CheckoutShell({ step, title, description, children, aside }: CheckoutShellProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10 lg:px-8">
      <CheckoutSteps current={step} />
      <div className="mt-6 flex flex-col gap-1.5 sm:mt-8">
        <h1 className="font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">{title}</h1>
        {description && <p className="text-sm text-ink-muted sm:text-base">{description}</p>}
      </div>
      <div className="mt-6 grid items-start gap-6 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
        {aside && <aside className="flex flex-col gap-4 lg:sticky lg:top-24">{aside}</aside>}
      </div>
    </div>
  );
}

/** Placeholder shown until local state has been loaded from the browser. */
export function CheckoutSkeleton({ step }: { step?: CheckoutStep }) {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10 lg:px-8"
      aria-busy="true"
      aria-label="Wczytywanie…"
    >
      {step !== undefined && <CheckoutSteps current={step} />}
      <div className="mt-8 h-11 w-56 animate-pulse rounded-xl bg-surface-soft" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-card bg-surface-soft" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-card bg-surface-soft" />
      </div>
    </div>
  );
}

export function EmptyCart({ title = "Twój koszyk jest pusty" }: { title?: string }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-4 py-20 text-center sm:py-28">
      <span className="flex size-16 items-center justify-center rounded-full bg-surface-soft text-ink-muted">
        <ShoppingBag aria-hidden="true" className="size-7" strokeWidth={1.5} />
      </span>
      <h1 className="font-serif text-4xl font-semibold">{title}</h1>
      <p className="text-sm text-ink-muted sm:text-base">
        Poznaj mieszkańców Zwierzakomatu i wybierz akcesoria na dobry początek.
      </p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={buttonClasses({ variant: "primary", size: "lg" })}>
          Przeglądaj sklep
        </Link>
        <Link href="/zamowienia" className={buttonClasses({ variant: "secondary", size: "lg" })}>
          Twoje zamówienia
        </Link>
      </div>
    </div>
  );
}
