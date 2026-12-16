import { Badge, cn } from "@zoolander/ui";
import Link from "next/link";
import { AVAILABILITY_LABELS, type Animal } from "@/data/mockData";
import { formatAge, formatWeight } from "@/lib/format";
import { CatalogImage } from "./catalog-image";
import { Price } from "./price";

interface AnimalCardProps {
  animal: Animal;
  className?: string;
  sizes?: string;
}

export function pickupShortLabel(animal: Animal): string {
  return animal.pickup.type === "zwierzakomat"
    ? `Boks #${animal.pickup.lockerNumber}`
    : `Woliera #${animal.pickup.enclosure}`;
}

export function AnimalCard({
  animal,
  className,
  sizes = "(min-width: 1280px) 300px, (min-width: 640px) 33vw, 50vw",
}: AnimalCardProps) {
  const available = animal.status === "dostepny";

  return (
    <Link
      href={`/zwierzeta/${animal.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card",
        "transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
        <CatalogImage
          image={animal.image}
          sizes={sizes}
          className={cn(
            "transition-transform duration-500 group-hover:scale-[1.04]",
            !available && "opacity-70 grayscale-[0.6]",
          )}
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5 sm:p-3">
          <Badge tone="glass" size="sm" dot className={cn(!available && "[&>span:first-child]:bg-live")}>
            {AVAILABILITY_LABELS[animal.status]}
          </Badge>
          <Badge tone="glass" size="sm" className="hidden sm:inline-flex">
            {pickupShortLabel(animal)}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-2xl leading-tight font-semibold text-ink">{animal.name}</h3>
          {animal.highlight && (
            <span className="hidden truncate text-[0.6875rem] font-semibold tracking-wide text-ink-muted uppercase sm:block">
              {animal.highlight}
            </span>
          )}
        </div>
        <p className="text-xs leading-snug text-ink-muted sm:text-sm">
          {animal.species}
          <span aria-hidden="true"> · </span>
          <span className="whitespace-nowrap">{formatAge(animal.ageMonths)}</span>
          <span aria-hidden="true"> · </span>
          <span className="whitespace-nowrap">{formatWeight(animal.weightKg)}</span>
        </p>
        <div className="mt-auto pt-2">
          {available ? (
            <Price priceGrosze={animal.priceGrosze} size="sm" />
          ) : (
            <span className="text-sm font-semibold text-ink-muted">Zarezerwowany</span>
          )}
        </div>
      </div>
    </Link>
  );
}
