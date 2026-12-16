"use client";

import { Button, FilterPills, Input, SectionHeader, type FilterPillOption } from "@zoolander/ui";
import { SearchX, Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { AnimalCard } from "@/components/catalog/animal-card";
import { CatalogGrid, CatalogItemCard } from "@/components/catalog/catalog-grid";
import { ProductCard } from "@/components/catalog/product-card";
import {
  ANIMALS,
  CATALOG,
  CATEGORY_LABELS,
  FEATURED_ITEMS,
  PRODUCTS,
  PROMOTED_PRODUCTS,
  itemCategory,
  type CatalogCategory,
} from "@/data/mockData";
import { pluralPl } from "@/lib/format";
import { matchesQuery } from "@/lib/search";

type CategoryFilter = "wszystkie" | CatalogCategory;

const CATEGORY_ORDER: CategoryFilter[] = ["wszystkie", "zwierzeta", "karmy", "akcesoria"];

interface HomeCatalogProps {
  /** Server-rendered editorial banner placed under the filters. */
  banner: ReactNode;
}

export function HomeCatalog({ banner }: HomeCatalogProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("wszystkie");
  const deferredQuery = useDeferredValue(query);

  const queryMatches = useMemo(() => CATALOG.filter((item) => matchesQuery(item, deferredQuery)), [deferredQuery]);

  const results = useMemo(
    () => (category === "wszystkie" ? queryMatches : queryMatches.filter((item) => itemCategory(item) === category)),
    [queryMatches, category],
  );

  const pillOptions: FilterPillOption<CategoryFilter>[] = CATEGORY_ORDER.map((value) => ({
    value,
    label: value === "wszystkie" ? "Wszystkie" : CATEGORY_LABELS[value],
    count:
      value === "wszystkie"
        ? queryMatches.length
        : queryMatches.filter((item) => itemCategory(item) === value).length,
  }));

  const filtering = deferredQuery.trim() !== "" || category !== "wszystkie";
  const resetFilters = () => {
    setQuery("");
    setCategory("wszystkie");
  };

  const resultsTitle = deferredQuery.trim()
    ? `Wyniki dla „${deferredQuery.trim()}”`
    : category === "wszystkie"
      ? "Wszystkie produkty"
      : CATEGORY_LABELS[category];

  return (
    <div className="flex flex-col pb-12 sm:pb-16">
      {/* Intro + search + filters ------------------------------------------ */}
      <section aria-labelledby="home-title" className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold tracking-[0.18em] text-ink-muted uppercase">
              Sklep zoologiczny · Warszawa
            </span>
            <h1 id="home-title" className="font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
              Znajdź nowego przyjaciela
            </h1>
          </div>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="w-full lg:max-w-md">
            <Input
              type="search"
              inputSize="lg"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Wyszukaj zwierzę lub produkt..."
              aria-label="Wyszukaj zwierzę lub produkt"
              autoComplete="off"
              enterKeyHint="search"
              leadingIcon={<Search />}
              className="[&::-webkit-search-cancel-button]:hidden"
              trailing={
                query ? (
                  <Button size="icon" variant="ghost" onClick={() => setQuery("")} aria-label="Wyczyść wyszukiwanie" className="size-9">
                    <X aria-hidden="true" className="size-4" />
                  </Button>
                ) : undefined
              }
            />
          </form>
        </div>
        <FilterPills
          ariaLabel="Kategorie"
          options={pillOptions}
          value={category}
          onChange={setCategory}
          className="mt-5"
        />
      </section>

      {filtering ? (
        /* Results ---------------------------------------------------------- */
        <section aria-live="polite" className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <SectionHeader
            as="h2"
            title={resultsTitle}
            description={`${results.length} ${pluralPl(results.length, "pozycja", "pozycje", "pozycji")}`}
            action={
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Wyczyść filtry
              </Button>
            }
          />
          {results.length > 0 ? (
            <CatalogGrid items={results} className="mt-6" />
          ) : (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface-soft px-6 py-14 text-center">
              <SearchX aria-hidden="true" className="size-8 text-ink-muted" />
              <p className="font-serif text-2xl font-semibold">Nic nie znaleźliśmy</p>
              <p className="max-w-sm text-sm text-ink-muted">
                Spróbuj innej nazwy — np. „królik”, „siano” albo „Albert” — lub wybierz inną kategorię.
              </p>
              <Button variant="secondary" size="sm" onClick={resetFilters} className="mt-2">
                Pokaż wszystkie produkty
              </Button>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Zwierzakomat showcase ---------------------------------------- */}
          <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">{banner}</div>

          {/* Przygotowane dla Ciebie --------------------------------------- */}
          <section aria-labelledby="featured-title" className="mx-auto w-full max-w-7xl pt-12 sm:pt-16">
            <SectionHeader
              eyebrow="Wybrane przez opiekunów"
              title={<span id="featured-title">Przygotowane dla Ciebie</span>}
              description="Mieszkańcy Zwierzakomatu gotowi do odbioru i wszystko, czego potrzebują na start."
              className="px-4 sm:px-6 lg:px-8"
            />
            <ul className="mt-6 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:scroll-px-6 sm:gap-4 sm:px-6 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {FEATURED_ITEMS.map((item) => (
                <li key={item.id} className="flex w-[15.5rem] shrink-0 snap-start sm:w-[17rem] lg:w-auto">
                  <CatalogItemCard item={item} className="w-full" />
                </li>
              ))}
            </ul>
          </section>

          {/* Promocje ------------------------------------------------------- */}
          <section aria-labelledby="promo-title" className="mt-12 border-y border-line bg-surface-soft py-12 sm:mt-16 sm:py-16">
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeader
                eyebrow="Tylko teraz"
                title={<span id="promo-title">Promocje</span>}
                description="Karmy i akcesoria w niższych cenach. Dodaj do koszyka jednym kliknięciem."
              />
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {PROMOTED_PRODUCTS.map((product) => (
                  <li key={product.id} className="flex">
                    <ProductCard product={product} className="w-full" />
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Wszystkie zwierzęta ------------------------------------------ */}
          <section aria-labelledby="animals-title" className="mx-auto w-full max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
            <SectionHeader
              eyebrow="Katalog"
              title={<span id="animals-title">Wszystkie zwierzęta</span>}
              description="Każde zwierzę ma przypisany boks i podgląd z kamery 24/7."
              action={
                <Button variant="ghost" size="sm" onClick={() => setCategory("zwierzeta")} className="hidden sm:inline-flex">
                  Tylko zwierzęta
                </Button>
              }
            />
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
              {ANIMALS.map((animal) => (
                <li key={animal.id} className="flex">
                  <AnimalCard animal={animal} className="w-full" sizes="(min-width: 1280px) 410px, (min-width: 640px) 33vw, 50vw" />
                </li>
              ))}
            </ul>
          </section>

          {/* Karmy i akcesoria -------------------------------------------- */}
          <section aria-labelledby="products-title" className="mx-auto w-full max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
            <SectionHeader
              eyebrow="Katalog"
              title={<span id="products-title">Karmy i akcesoria</span>}
              description="Sprawdzone produkty, których używamy w boksach Zwierzakomatu."
            />
            <CatalogGrid items={PRODUCTS} className="mt-6" />
          </section>
        </>
      )}
    </div>
  );
}
