import { Badge, buttonClasses, cn, SectionHeader } from "@zoolander/ui";
import {
  ArrowRight,
  Clock,
  Droplets,
  MapPin,
  QrCode,
  ShoppingBag,
  Sun,
  Thermometer,
  Unlock,
  Video,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CatalogImage } from "@/components/catalog/catalog-image";
import { ANIMALS, MAIN_PICKUP_LOCATION, STORE_INFO, type ImageAsset } from "@/data/mockData";

export const metadata: Metadata = {
  title: "Zwierzakomat",
  description:
    "Zwierzakomat ZOOLANDER 2.0 — bezpieczny odbiór zwierząt 24/7 z boksów z kontrolą temperatury, świeżym powietrzem, stałym dostępem do wody, światłem dziennym i monitoringiem.",
};

const STATS = [
  { value: "24/7", label: "odbiór o każdej porze" },
  { value: "6", label: "boksów z kontrolą klimatu" },
  { value: "18–22°C", label: "temperatura dopasowana do gatunku" },
  { value: "100%", label: "boksów pod stałym monitoringiem" },
];

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ShoppingBag,
    title: "Zamów online",
    text: "Wybierz zwierzę i akcesoria, a jako metodę dostawy wskaż Zwierzakomat. Opiekun przygotuje boks na przyjazd pupila.",
  },
  {
    icon: QrCode,
    title: "Otrzymaj kod QR",
    text: "Gdy boks będzie gotowy, w szczegółach zamówienia pojawi się unikalny kod QR. Do tego czasu możesz podglądać pupila na żywo.",
  },
  {
    icon: Unlock,
    title: "Odbierz bezpiecznie",
    text: "Zeskanuj kod na ekranie Zwierzakomatu — drzwiczki boksu otworzą się automatycznie. Odbiór jest możliwy 24/7.",
  },
];

const PILLARS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Thermometer,
    title: "Kontrolowana temperatura",
    text: "Każdy boks utrzymuje temperaturę dopasowaną do gatunku — od 18°C dla szynszyli po 22°C dla gryzoni.",
  },
  {
    icon: Wind,
    title: "Świeże powietrze",
    text: "Cicha wentylacja wymienia powietrze kilka razy na godzinę — bez przeciągów i bez hałasu.",
  },
  {
    icon: Droplets,
    title: "Stały dostęp do wody",
    text: "Poidła z czujnikiem poziomu same zgłaszają opiekunowi potrzebę uzupełnienia wody.",
  },
  {
    icon: Sun,
    title: "Światło dzienne",
    text: "Oświetlenie LED odtwarza naturalny rytm dnia i nocy, aby nie zaburzać snu zwierząt.",
  },
  {
    icon: Video,
    title: "Monitoring 24/7",
    text: "Kamera w każdym boksie pozwala opiekunom — i Tobie — sprawdzić, jak czuje się pupil.",
  },
];

type BoxState =
  | { kind: "occupied"; name: string; species: string; slug: string; available: boolean; image: ImageAsset }
  | { kind: "free" };

function boxStates(): { number: string; state: BoxState }[] {
  return Array.from({ length: MAIN_PICKUP_LOCATION.boxes }, (_, i) => {
    const number = String(i + 1).padStart(2, "0");
    const animal = ANIMALS.find(
      (a) =>
        a.pickup.type === "zwierzakomat" &&
        a.pickup.locationId === MAIN_PICKUP_LOCATION.id &&
        a.pickup.lockerNumber === number,
    );
    return {
      number,
      state: animal
        ? {
            kind: "occupied",
            name: animal.name,
            species: animal.species,
            slug: animal.slug,
            available: animal.status === "dostepny",
            image: animal.image,
          }
        : { kind: "free" },
    };
  });
}

export default function ZwierzakomatPage() {
  const boxes = boxStates();

  return (
    <div className="flex flex-col">
      {/* Hero ---------------------------------------------------------------- */}
      <section className="relative isolate overflow-hidden bg-charcoal text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-48 left-1/2 -z-10 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-led/10 blur-3xl"
        />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-led/60 to-transparent" />

        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 pt-10 pb-8 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14 lg:px-8 lg:pt-20 lg:pb-14">
          <div className="flex flex-col items-start gap-5">
            <div className="flex flex-wrap gap-2">
              <Badge tone="led" dot>
                Zwierzakomat 2.0
              </Badge>
              <Badge tone="glass" dot pulse>
                Czynny 24/7
              </Badge>
            </div>
            <h1 className="font-serif text-[2.75rem] leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Nowy sposób na większe początki
            </h1>
            <p className="max-w-lg text-[0.9375rem] leading-relaxed text-white/70 sm:text-base">
              Zwierzakomat to inteligentny punkt odbioru zwierząt. Każdy boks dba o temperaturę, powietrze, wodę i
              światło, a kamera 24/7 pozwala zajrzeć do pupila, zanim go odbierzesz.
            </p>
            <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row">
              <Link href="/" className={buttonClasses({ variant: "inverse", size: "lg" })}>
                Wybierz zwierzę
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a href="#jak-to-dziala" className={buttonClasses({ variant: "outline-inverse", size: "lg" })}>
                Jak to działa?
              </a>
            </div>
          </div>

          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-card border border-charcoal-line shadow-2xl shadow-black/50">
            <Image
              src="/images/zwierzakomat.png"
              alt="Zwierzakomat ZOOLANDER 2.0 — sześć podświetlonych boksów ze zwierzętami, ekran odbioru i panel standardów dobrostanu"
              fill
              preload
              sizes="(min-width: 1280px) 720px, (min-width: 1024px) 57vw, 100vw"
              className="object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4">
              <Badge tone="glass" size="sm">
                <MapPin aria-hidden="true" className="size-3" />
                {MAIN_PICKUP_LOCATION.address}, {MAIN_PICKUP_LOCATION.city}
              </Badge>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="border-t border-charcoal-line">
          <dl className="mx-auto grid w-full max-w-7xl grid-cols-2 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={cn(
                  "flex flex-col gap-1 py-6 lg:py-8",
                  i % 2 === 1 && "border-l border-charcoal-line pl-4 sm:pl-6",
                  i >= 2 && "border-t border-charcoal-line lg:border-t-0",
                  i === 2 && "lg:border-l lg:pl-6",
                  i === 3 && "lg:pl-6",
                  i === 1 && "lg:pl-6",
                )}
              >
                <dt className="order-2 text-xs leading-snug text-white/60 sm:text-sm">{stat.label}</dt>
                <dd className="order-1 font-serif text-3xl font-semibold text-white sm:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Jak to działa ------------------------------------------------------ */}
      <section id="jak-to-dziala" aria-labelledby="steps-title" className="scroll-mt-20 bg-surface">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeader
            eyebrow="Jak to działa"
            title={<span id="steps-title">Trzy kroki do nowego przyjaciela</span>}
            description="Od zamówienia do pierwszego wspólnego wieczoru — bez kolejek i bez stresu dla zwierzęcia."
          />
          <ol className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex flex-col gap-4 rounded-card border border-line bg-surface-soft p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-charcoal text-white">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span aria-hidden="true" className="font-serif text-5xl leading-none font-semibold text-ink/10">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-lg font-semibold text-ink">
                    <span className="sr-only">Krok {i + 1}: </span>
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{text}</p>
                </div>
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 -right-4 z-10 hidden size-7 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-ink-muted md:flex"
                  >
                    <ArrowRight className="size-3.5" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Standardy dobrostanu -------------------------------------------- */}
      <section aria-labelledby="pillars-title" className="bg-charcoal text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeader
            tone="dark"
            eyebrow="Standardy dobrostanu"
            title={<span id="pillars-title">Pięć standardów każdego boksu</span>}
            description="Zwierzakomat projektowaliśmy razem z lekarzami weterynarii. Każdy boks spełnia te same rygorystyczne normy."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex flex-col gap-4 rounded-card border border-charcoal-line bg-charcoal-hover p-5 transition-colors hover:border-led/40"
              >
                <span className="flex size-11 items-center justify-center rounded-full border border-led/35 text-led">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-serif text-xl leading-tight font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-white/65">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Stan boksów ----------------------------------------------------------- */}
      <section aria-labelledby="boxes-title" className="bg-surface">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14 lg:px-8">
          <div className="flex flex-col gap-6">
            <SectionHeader
              eyebrow="Na żywo"
              title={<span id="boxes-title">Stan boksów — Koszykowa 01</span>}
              description="Podgląd zajętości Zwierzakomatu. Kliknij mieszkańca, aby zobaczyć jego profil i obraz z kamery."
            />
            <dl className="grid gap-3 rounded-card border border-line bg-surface-soft p-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-muted" />
                <div>
                  <dt className="sr-only">Adres</dt>
                  <dd className="font-semibold text-ink">
                    {MAIN_PICKUP_LOCATION.address}, {MAIN_PICKUP_LOCATION.city}
                  </dd>
                  <dd className="text-ink-muted">{MAIN_PICKUP_LOCATION.description}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-muted" />
                <div>
                  <dt className="sr-only">Godziny</dt>
                  <dd className="font-semibold text-ink">Odbiór z boksu 24/7</dd>
                  <dd className="text-ink-muted">Opiekun na miejscu: {STORE_INFO.openingHours}</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="rounded-card border border-charcoal-line bg-charcoal p-3 sm:p-4">
            <div className="flex items-center justify-between px-1 pb-3 text-[0.6875rem] font-semibold tracking-[0.14em] text-led uppercase">
              <span>Zwierzakomat · {MAIN_PICKUP_LOCATION.boxes} boksów</span>
              <span className="inline-flex items-center gap-1.5 text-white/70">
                <span aria-hidden="true" className="size-1.5 animate-pulse-dot rounded-full bg-locker" />
                Online
              </span>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
              {boxes.map(({ number, state }) => {
                const inner = (
                  <>
                    {state.kind === "occupied" && (
                      <>
                        <CatalogImage
                          image={{ src: state.image.src, alt: "" }}
                          sizes="(min-width: 640px) 200px, 45vw"
                          className={cn(
                            "-z-10 opacity-75 transition-[opacity,transform] duration-300 group-hover:scale-[1.04] group-hover:opacity-90",
                            !state.available && "opacity-45 grayscale-[0.6]",
                          )}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal via-charcoal/45 to-charcoal/30"
                        />
                      </>
                    )}
                    <div className="flex items-start justify-between">
                      <span className="font-serif text-3xl leading-none font-semibold text-white/90">{number}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1 h-4 w-1 rounded-full",
                          state.kind === "free" ? "bg-white/20" : state.available ? "bg-locker" : "bg-amber-400",
                        )}
                      />
                    </div>
                    <div className="mt-auto flex flex-col gap-0.5">
                      {state.kind === "occupied" ? (
                        <>
                          <span className="text-sm font-semibold text-white">{state.name}</span>
                          <span className="truncate text-xs text-white/75">{state.species}</span>
                          <span className={cn("text-[0.6875rem] font-semibold", state.available ? "text-locker" : "text-amber-400")}>
                            {state.available ? "Dostępny" : "Zarezerwowany"}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-sm font-semibold text-white/70">Wolny boks</span>
                          <span className="text-xs text-white/60">Gotowy na nowego mieszkańca</span>
                        </>
                      )}
                    </div>
                  </>
                );
                const tileClass =
                  "group relative isolate flex aspect-[4/5] flex-col gap-2 overflow-hidden rounded-xl border border-charcoal-line bg-gradient-to-b from-charcoal-hover to-charcoal p-3 sm:aspect-[5/4]";
                return (
                  <li key={number} className="flex">
                    {state.kind === "occupied" ? (
                      <Link
                        href={`/zwierzeta/${state.slug}`}
                        aria-label={`Boks ${number}: ${state.name}, ${state.species}`}
                        className={cn(
                          tileClass,
                          "w-full transition-colors hover:border-led/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-led",
                        )}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div className={cn(tileClass, "w-full border-dashed")}>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA ------------------------------------------------------------------- */}
      <section className="border-t border-line bg-surface-soft">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-5 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex flex-col gap-2">
            <h2 className="font-serif text-3xl leading-tight font-semibold text-balance sm:text-4xl">
              Gotowy na większe początki?
            </h2>
            <p className="text-sm text-ink-muted sm:text-base">
              Poznaj mieszkańców Zwierzakomatu i zarezerwuj odbiór w dogodnym terminie.
            </p>
          </div>
          <Link href="/" className={buttonClasses({ variant: "primary", size: "lg", className: "w-full md:w-auto" })}>
            Przeglądaj zwierzęta
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
