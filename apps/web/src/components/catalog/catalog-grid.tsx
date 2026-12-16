import { cn } from "@zoolander/ui";
import type { CatalogItem } from "@/data/mockData";
import { AnimalCard } from "./animal-card";
import { ProductCard } from "./product-card";

export function CatalogItemCard({ item, className }: { item: CatalogItem; className?: string }) {
  return item.kind === "animal" ? (
    <AnimalCard animal={item} className={className} />
  ) : (
    <ProductCard product={item} className={className} />
  );
}

interface CatalogGridProps {
  items: CatalogItem[];
  className?: string;
}

export function CatalogGrid({ items, className }: CatalogGridProps) {
  return (
    <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5", className)}>
      {items.map((item) => (
        <li key={item.id} className="flex">
          <CatalogItemCard item={item} className="w-full" />
        </li>
      ))}
    </ul>
  );
}
