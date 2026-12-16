"use client";

import { Button, Input } from "@zoolander/ui";
import { CheckCircle2, TicketPercent, X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { getPromo } from "@/lib/checkout";
import { useShopStore } from "@/lib/shop-store";

export function PromoCodeForm() {
  const inputId = useId();
  const promoCode = useShopStore((s) => s.promoCode);
  const applyPromoCode = useShopStore((s) => s.applyPromoCode);
  const removePromoCode = useShopStore((s) => s.removePromoCode);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [justApplied, setJustApplied] = useState(false);

  const applied = getPromo(promoCode);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = applyPromoCode(value);
    if (result.ok) {
      setError(null);
      setValue("");
      setJustApplied(true);
    } else {
      setJustApplied(false);
      setError(
        result.error === "empty"
          ? "Wpisz kod rabatowy."
          : `Kod „${result.code}” jest nieprawidłowy lub wygasł. Sprawdź pisownię i spróbuj ponownie.`,
      );
    }
  };

  if (applied) {
    return (
      <div className="flex items-start gap-3 rounded-card border border-locker/30 bg-locker/[0.06] p-4" role="status">
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-green-700" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-sm font-semibold text-ink">
            {justApplied ? `Kod ${applied.code} został zastosowany!` : `Kod ${applied.code} jest aktywny`}
          </p>
          <p className="text-sm text-ink-muted">{applied.label} — rabat naliczony w podsumowaniu.</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            removePromoCode();
            setJustApplied(false);
          }}
          className="-my-1 -mr-2 shrink-0 text-ink-muted"
          leadingIcon={<X aria-hidden="true" className="size-3.5" />}
        >
          Usuń
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
      <label htmlFor={inputId} className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-ink">
        <TicketPercent aria-hidden="true" className="size-4 text-ink-muted" />
        Kod rabatowy
      </label>
      <div className="flex items-start gap-2">
        <Input
          id={inputId}
          value={value}
          onChange={(e) => {
            setValue(e.target.value.toUpperCase());
            if (error) setError(null);
          }}
          placeholder="Wpisz kod"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          error={error}
          containerClassName="flex-1"
          className="uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="secondary">
          Zastosuj
        </Button>
      </div>
      {!error && (
        <p className="text-xs text-ink-muted">
          Wersja demo: wypróbuj kod <span className="font-semibold text-ink">ZOO2026</span> (−10%).
        </p>
      )}
    </form>
  );
}
