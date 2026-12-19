import { Badge, buttonClasses, Card, SectionHeader, type LiveCameraSource } from "@zoolander/ui";
import { Ban, ChevronRight, Clock, HeartPulse, House, Leaf, MapPin, Store, Warehouse } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnimalActions } from "@/components/animal/animal-actions";
import { AnimalLiveView } from "@/components/animal/animal-live-view";
import { AnimalCard } from "@/components/catalog/animal-card";
import { Price } from "@/components/catalog/price";
import {
  ANIMALS,
  AVAILABILITY_LABELS,
  STORE_INFO,
  getAnimalBySlug,
  getPickupLocation,
  type Animal,
} from "@/data/mockData";
import { formatAge, formatWeight } from "@/lib/format";

interface AnimalPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return ANIMALS.map((animal) => ({ slug: animal.slug }));
}

export async function generateMetadata({ params }: AnimalPageProps): Promise<Metadata> {
  const animal = getAnimalBySlug((await params).slug);
  if (!animal) return {};
  return {
    title: `${animal.name} — ${animal.species}`,
    description: animal.description,
  };
}

function cameraSources(animal: Animal): LiveCameraSource[] {
  if (animal.pickup.type === "sklep") {
    return [
      { id: "kamera-01", label: "Kamera 01 — Woliera", posterSrc: animal.image.src },
      { id: "kamera-02", label: "Kamera 02 — Zbliżenie", posterSrc: animal.image.src, posterFocus: "35% 30%" },
    ];
  }
  return [
    { id: "kamera-01", label: "Kamera 01 — Boks", posterSrc: animal.image.src },
    { id: "kamera-02", label: "Kamera 02 — Wybieg", posterSrc: "/images/zwierzakomat-boksy.webp" },
  ];
}

function pickupInfo(animal: Animal) {
  if (animal.pickup.type === "zwierzakomat") {
    const location = getPickupLocation(animal.pickup.locationId);
    const address = location ? `${location.address}, ${location.city}` : "";
    return {
      icon: Warehouse,
      unitLabel: "Boks",
      number: animal.pickup.lockerNumber,
      title: `Zwierzakomat · Boks #${animal.pickup.lockerNumber}`,
      address,
      details: "Boks z kontrolą klimatu · odbiór 24/7 kodem QR",
      locationLabel: `Zwierzakomat · ${address}`,
    };
  }
  const address = `${STORE_INFO.address}, ${STORE_INFO.city}`;
  return {
    icon: Store,
    unitLabel: "Woliera",
    number: animal.pickup.enclosure,
    title: `Odbiór w sklepie · Woliera #${animal.pickup.enclosure}`,
    address,
    details: `Odbiór osobisty z opiekunem · ${STORE_INFO.openingHours}`,
    locationLabel: `${STORE_INFO.name} · ${address}`,
  };
}

export default async function AnimalPage({ params }: AnimalPageProps) {
  const animal = getAnimalBySlug((await params).slug);
  if (!animal) notFound();

  const available = animal.status === "dostepny";
  const pickup = pickupInfo(animal);
  const PickupIcon = pickup.icon;
  const others = ANIMALS.filter((a) => a.id !== animal.id && a.status === "dostepny").slice(0, 3);

  const specs = [
    { label: "Gatunek", value: animal.species },
    { label: "Wiek", value: formatAge(animal.ageMonths) },
    { label: "Waga", value: formatWeight(animal.weightKg) },
    { label: "Odbiór", value: `${pickup.unitLabel} #${pickup.number}` },
  ];

  const care = [
    { icon: Leaf, label: "Dieta", value: animal.care.diet },
    { icon: House, label: "Warunki", value: animal.care.habitat },
    { icon: HeartPulse, label: "Długość życia", value: animal.care.lifespan },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-4 pb-14 sm:px-6 sm:pt-8 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Ścieżka" className="mb-4 sm:mb-6">
        <ol className="flex items-center gap-1.5 text-xs text-ink-muted">
          <li className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-ink hover:underline">
              Sklep
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5" />
          </li>
          <li className="flex items-center gap-1.5">
            Zwierzęta
            <ChevronRight aria-hidden="true" className="size-3.5" />
          </li>
          <li aria-current="page" className="font-medium text-ink">
            {animal.name}
          </li>
        </ol>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-12">
        {/* Viewer */}
        <div className="lg:sticky lg:top-24">
          <AnimalLiveView
            animalName={animal.name}
            lockerNumber={pickup.number}
            unitLabel={pickup.unitLabel}
            photoSrc={animal.image.src}
            photoAlt={animal.image.alt}
            telemetry={animal.telemetry}
            cameras={cameraSources(animal)}
            locationLabel={pickup.locationLabel}
          />
        </div>

        {/* Details */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <Badge tone={available ? "success" : "danger"} dot>
                {AVAILABILITY_LABELS[animal.status]}
              </Badge>
              {animal.highlight && <Badge tone="outline">{animal.highlight}</Badge>}
            </div>
            <h1 className="font-serif text-5xl leading-none font-semibold tracking-tight sm:text-6xl">{animal.name}</h1>
            <p className="text-base text-ink-muted">{animal.species}</p>
            {available && <Price priceGrosze={animal.priceGrosze} size="lg" />}
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
            {specs.map((spec) => (
              <div key={spec.label} className="flex flex-col gap-0.5 bg-surface p-3.5">
                <dt className="text-[0.6875rem] font-semibold tracking-wide text-ink-muted uppercase">{spec.label}</dt>
                <dd className="text-sm font-semibold text-ink">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <p className="text-[0.9375rem] leading-relaxed text-ink/85">{animal.description}</p>

          <ul className="flex flex-wrap gap-2" aria-label="Cechy">
            {animal.traits.map((trait) => (
              <li key={trait} className="rounded-full bg-surface-soft px-3 py-1.5 text-xs font-medium text-ink">
                {trait}
              </li>
            ))}
          </ul>

          {/* Locker assignment */}
          <Card variant="dark" padding="md" className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-led/35 text-led">
              <PickupIcon aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-led uppercase">Miejsce odbioru</p>
              <p className="font-serif text-xl leading-tight font-semibold">{pickup.title}</p>
              <p className="flex items-center gap-1.5 text-sm text-white/70">
                <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                {pickup.address}
              </p>
              <p className="flex items-center gap-1.5 text-sm text-white/70">
                <Clock aria-hidden="true" className="size-3.5 shrink-0" />
                {pickup.details}
              </p>
            </div>
          </Card>

          {/* Actions */}
          {available ? (
            <AnimalActions animal={{ id: animal.id, name: animal.name }} />
          ) : (
            <div className="flex flex-col gap-3">
              <div
                role="status"
                className="flex items-start gap-4 rounded-card border border-danger/25 bg-danger/[0.04] p-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
                  <Ban aria-hidden="true" className="size-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-semibold text-ink">Produkt Niedostępny</p>
                  <p className="text-sm leading-relaxed text-ink-muted">{animal.unavailableNote}</p>
                </div>
              </div>
              <Link href="/" className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}>
                ← Powrót
              </Link>
            </div>
          )}

          {/* Care */}
          <dl className="flex flex-col divide-y divide-line rounded-card border border-line">
            {care.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 p-4">
                <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-muted" />
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
                  <dd className="text-sm text-ink">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Others */}
      <section aria-labelledby="others-title" className="mt-14 sm:mt-20">
        <SectionHeader
          eyebrow="Zwierzakomat"
          title={<span id="others-title">{available ? "Poznaj też" : "Na Ciebie czekają"}</span>}
          description="Inni mieszkańcy gotowi do odbioru."
          action={
            <Link href="/" className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
              Wszystkie zwierzęta
            </Link>
          }
        />
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
          {others.map((other, i) => (
            <li key={other.id} className={i === 2 ? "hidden sm:flex" : "flex"}>
              <AnimalCard animal={other} className="w-full" sizes="(min-width: 1280px) 410px, (min-width: 640px) 33vw, 50vw" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
