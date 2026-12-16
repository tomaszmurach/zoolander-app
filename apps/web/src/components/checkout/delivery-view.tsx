"use client";

import { Badge, Button, buttonClasses, cn, Input, RadioOptionCard } from "@zoolander/ui";
import { AlertTriangle, ArrowLeft, ArrowRight, Sparkles, Store, Truck, Warehouse } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import {
  DELIVERY_METHODS,
  DEMO_CUSTOMER,
  PICKUP_LOCATIONS,
  STORE_INFO,
  type CustomerDetails,
  type DeliveryMethodId,
} from "@/data/mockData";
import { computeTotals, formatPostalCode, validateCustomer, zwierzakomatBlockers } from "@/lib/checkout";
import { formatPrice } from "@/lib/format";
import { useShopHydrated, useShopStore } from "@/lib/shop-store";
import { CheckoutShell, CheckoutSkeleton, EmptyCart } from "./checkout-shell";
import { TotalsSummary } from "./totals-summary";

const METHOD_ICONS: Record<DeliveryMethodId, ReactNode> = {
  zwierzakomat: <Warehouse />,
  "odbior-w-sklepie": <Store />,
  "dostawa-do-mieszkania": <Truck />,
};

const METHOD_ORDER: DeliveryMethodId[] = ["zwierzakomat", "odbior-w-sklepie", "dostawa-do-mieszkania"];

const FIELDS: {
  key: keyof CustomerDetails;
  label: string;
  autoComplete: string;
  className?: string;
  inputMode?: "numeric";
}[] = [
  { key: "fullName", label: "Imię i nazwisko", autoComplete: "name", className: "sm:col-span-2" },
  { key: "street", label: "Ulica, numer domu / mieszkania", autoComplete: "street-address", className: "sm:col-span-2" },
  { key: "postalCode", label: "Kod pocztowy", autoComplete: "postal-code", inputMode: "numeric" },
  { key: "city", label: "Miejscowość", autoComplete: "address-level2" },
];

export function DeliveryView() {
  const router = useRouter();
  const hydrated = useShopHydrated();
  const lines = useShopStore((s) => s.lines);
  const promoCode = useShopStore((s) => s.promoCode);
  const customer = useShopStore((s) => s.customer);
  const deliveryMethod = useShopStore((s) => s.deliveryMethod);
  const pickupLocationId = useShopStore((s) => s.pickupLocationId);
  const updateCustomer = useShopStore((s) => s.updateCustomer);
  const setDeliveryMethod = useShopStore((s) => s.setDeliveryMethod);
  const setPickupLocation = useShopStore((s) => s.setPickupLocation);
  const [showErrors, setShowErrors] = useState(false);

  const totals = useMemo(() => computeTotals(lines, promoCode, deliveryMethod), [lines, promoCode, deliveryMethod]);
  const blockers = useMemo(() => zwierzakomatBlockers(lines), [lines]);
  const errors = validateCustomer(customer);
  const zwierzakomatBlocked = blockers.length > 0;
  const methodInvalid = deliveryMethod === "zwierzakomat" && zwierzakomatBlocked;

  if (!hydrated) return <CheckoutSkeleton step={1} />;
  if (totals.itemCount === 0) return <EmptyCart />;

  const goToPayment = () => {
    if (Object.keys(errors).length > 0 || methodInvalid) {
      setShowErrors(true);
      const firstInvalid = FIELDS.find((f) => errors[f.key]);
      if (firstInvalid) document.getElementById(`customer-${firstInvalid.key}`)?.focus();
      return;
    }
    router.push("/koszyk/platnosc");
  };

  return (
    <CheckoutShell
      step={1}
      title="Dostawa"
      description="Podaj dane odbiorcy i wybierz, jak chcesz odebrać zamówienie."
      aside={
        <TotalsSummary totals={totals}>
          <Button size="lg" fullWidth onClick={goToPayment} trailingIcon={<ArrowRight aria-hidden="true" className="size-4" />}>
            Przejdź do płatności
          </Button>
          <Link href="/koszyk" className={buttonClasses({ variant: "secondary", size: "md", fullWidth: true })}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Wróć do koszyka
          </Link>
        </TotalsSummary>
      }
    >
      {/* Customer details ---------------------------------------------- */}
      <section aria-labelledby="customer-title" className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="customer-title" className="font-serif text-2xl font-semibold">
            Dane odbiorcy
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              updateCustomer(DEMO_CUSTOMER);
              setShowErrors(false);
            }}
            leadingIcon={<Sparkles aria-hidden="true" className="size-4" />}
          >
            Wypełnij danymi demo
          </Button>
        </div>
        <form className="grid gap-4 sm:grid-cols-2" noValidate onSubmit={(e) => e.preventDefault()}>
          {FIELDS.map((field) => (
            <Input
              key={field.key}
              id={`customer-${field.key}`}
              label={field.label}
              value={customer[field.key]}
              autoComplete={field.autoComplete}
              inputMode={field.inputMode}
              required
              onChange={(e) =>
                updateCustomer({
                  [field.key]: field.key === "postalCode" ? formatPostalCode(e.target.value) : e.target.value,
                })
              }
              placeholder={field.key === "postalCode" ? "00-000" : undefined}
              error={showErrors ? errors[field.key] : undefined}
              containerClassName={field.className}
            />
          ))}
        </form>
      </section>

      {/* Delivery method ----------------------------------------------- */}
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-serif text-2xl font-semibold">Sposób dostawy</legend>
        {METHOD_ORDER.map((id) => {
          const method = DELIVERY_METHODS[id];
          const blocked = id === "zwierzakomat" && zwierzakomatBlocked;
          return (
            <RadioOptionCard<DeliveryMethodId>
              key={id}
              name="delivery-method"
              value={id}
              checked={deliveryMethod === id}
              onChange={setDeliveryMethod}
              icon={METHOD_ICONS[id]}
              title={method.label}
              description={
                blocked
                  ? `Niedostępne dla ptaków — ${blockers.map((a) => a.name).join(", ")} odbierzesz w salonie.`
                  : id === "odbior-w-sklepie"
                    ? `${STORE_INFO.address}, ${STORE_INFO.city} · ${STORE_INFO.openingHours}`
                    : method.description
              }
              aside={method.priceGrosze === 0 ? "Gratis" : formatPrice(method.priceGrosze)}
              disabled={blocked}
            >
              {id === "zwierzakomat" && !blocked && (
                <PickupLocationPicker value={pickupLocationId} onChange={setPickupLocation} />
              )}
              {id === "dostawa-do-mieszkania" && (
                <p className="text-sm text-ink-muted">
                  Kurier ze specjalistycznym transportem przywiezie zamówienie pod adres:{" "}
                  <span className="font-medium text-ink">
                    {customer.street}, {customer.postalCode} {customer.city}
                  </span>
                  . Zwierzęta podróżują w klimatyzowanym przedziale pod opieką opiekuna.
                </p>
              )}
            </RadioOptionCard>
          );
        })}
        {methodInvalid && (
          <p role="alert" className="flex items-start gap-2 text-sm text-danger">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Wybierz odbiór w sklepie lub dostawę do mieszkania — ptaki nie są wydawane przez Zwierzakomat.
          </p>
        )}
      </fieldset>
    </CheckoutShell>
  );
}

function PickupLocationPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-ink">Wybierz lokalizację Zwierzakomatu</legend>
      {PICKUP_LOCATIONS.map((location, i) => {
        const selected = value === location.id;
        return (
          <label
            key={location.id}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors",
              selected ? "border-charcoal bg-surface-soft" : "border-line hover:bg-surface-soft",
            )}
          >
            <input
              type="radio"
              name="pickup-location"
              value={location.id}
              checked={selected}
              onChange={() => onChange(location.id)}
              className="size-4 shrink-0 accent-charcoal"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold text-ink">
                {location.address}, {location.city}
              </span>
              <span className="text-xs text-ink-muted">
                {location.description} · {location.boxes} boksów
              </span>
            </span>
            {i === 0 && (
              <Badge tone="success" size="sm">
                Najbliżej
              </Badge>
            )}
          </label>
        );
      })}
    </fieldset>
  );
}
