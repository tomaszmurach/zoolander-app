import { CATEGORY_LABELS, itemCategory, type CatalogItem } from "@/data/mockData";

/** Lowercases and strips Polish diacritics so "zwierzeta" matches "Zwierzęta". */
export function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase("pl")
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function haystack(item: CatalogItem): string {
  const parts =
    item.kind === "animal"
      ? [item.name, item.species, item.highlight ?? "", item.description, ...item.traits]
      : [item.name, item.variant, item.audience, item.description, item.label ?? ""];
  return normalizeText([...parts, CATEGORY_LABELS[itemCategory(item)]].join(" "));
}

/** Every word of the query must appear somewhere in the item's text. */
export function matchesQuery(item: CatalogItem, query: string): boolean {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = haystack(item);
  return terms.every((term) => text.includes(term));
}
