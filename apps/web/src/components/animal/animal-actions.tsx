"use client";

import { Button, buttonClasses } from "@zoolander/ui";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import type { Animal } from "@/data/mockData";
import { selectIsInCart, useShopStore } from "@/lib/shop-store";

/** "← Powrót" + "Do koszyka" for an available animal. */
export function AnimalActions({ animal }: { animal: Pick<Animal, "id" | "name"> }) {
  const inCart = useShopStore(selectIsInCart(animal.id));
  const addItem = useShopStore((s) => s.addItem);

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3">
        <Link href="/" className={buttonClasses({ variant: "secondary", size: "lg", fullWidth: true })}>
          ← Powrót
        </Link>
        {inCart ? (
          <Link href="/koszyk" className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}>
            Przejdź do koszyka
          </Link>
        ) : (
          <Button
            size="lg"
            fullWidth
            onClick={() => addItem(animal.id)}
            leadingIcon={<ShoppingBag aria-hidden="true" className="size-[1.125rem]" />}
          >
            Do koszyka
          </Button>
        )}
      </div>
      <p role="status" className="flex items-center gap-1.5 text-sm text-green-700">
        {inCart && (
          <>
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            {animal.name} czeka w Twoim koszyku.
          </>
        )}
      </p>
    </div>
  );
}
