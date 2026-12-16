"use client";

import { Check, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useShopStore } from "@/lib/shop-store";

type Phase = "idle" | "confirm" | "done";

/** Discreet footer control that restores the seeded demo state. */
export function ResetDemoButton() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (phase !== "done") return;
    const id = window.setTimeout(() => setPhase("idle"), 2500);
    return () => window.clearTimeout(id);
  }, [phase]);

  const reset = () => {
    useShopStore.getState().resetDemo();
    setPhase("done");
    router.push("/");
  };

  const linkClass =
    "rounded-sm underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal";

  return (
    <div className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted" aria-live="polite">
      {phase === "idle" && (
        <button type="button" onClick={() => setPhase("confirm")} className={`inline-flex items-center gap-1.5 ${linkClass}`}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Resetuj demo
        </button>
      )}
      {phase === "confirm" && (
        <>
          <span>Przywrócić koszyk i zamówienia demonstracyjne?</span>
          <button type="button" onClick={reset} className={`font-semibold text-ink ${linkClass}`}>
            Tak, resetuj
          </button>
          <button type="button" onClick={() => setPhase("idle")} className={linkClass}>
            Anuluj
          </button>
        </>
      )}
      {phase === "done" && (
        <span className="inline-flex items-center gap-1.5 text-green-700">
          <Check aria-hidden="true" className="size-3.5" />
          Przywrócono dane demonstracyjne
        </span>
      )}
    </div>
  );
}
