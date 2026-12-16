import { Badge, buttonClasses } from "@zoolander/ui";
import { ArrowRight, Droplets, Thermometer, Video } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const HIGHLIGHTS = [
  { icon: Thermometer, label: "Kontrola klimatu" },
  { icon: Droplets, label: "Stały dostęp do wody" },
  { icon: Video, label: "Kamera 24/7" },
];

/** Compact dark-charcoal editorial banner promoting Zwierzakomat. */
export function ZwierzakomatBanner() {
  return (
    <section
      aria-labelledby="zwierzakomat-banner-title"
      className="relative isolate grid overflow-hidden rounded-card border border-charcoal-line bg-charcoal text-white md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]"
    >
      {/* Warm LED strip */}
      <div aria-hidden="true" className="absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-led/70 to-transparent" />

      <div className="relative order-2 flex flex-col items-start gap-4 p-6 sm:p-8 md:order-1 lg:p-12">
        <Badge tone="led" dot size="sm">
          Zwierzakomat 2.0
        </Badge>
        <h2
          id="zwierzakomat-banner-title"
          className="font-serif text-[2.25rem] leading-[1.02] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]"
        >
          Nowy sposób na większe początki
        </h2>
        <p className="max-w-md text-[0.9375rem] leading-relaxed text-white/70">
          Bezpieczny odbiór zwierząt 24/7. Zamów online i odbierz pupila z boksu z kontrolą klimatu — o dowolnej
          porze, bez stresu.
        </p>
        <ul className="flex flex-wrap gap-2">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-line bg-charcoal-hover px-3 py-1.5 text-xs text-white/85"
            >
              <Icon aria-hidden="true" className="size-3.5 text-led" />
              {label}
            </li>
          ))}
        </ul>
        <Link href="/zwierzakomat" className={buttonClasses({ variant: "inverse", className: "mt-2" })}>
          Poznaj Zwierzakomat
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <div className="relative order-1 aspect-[3/2] md:order-2 md:aspect-auto md:min-h-[24rem]">
        <Image
          src="/images/zwierzakomat.png"
          alt="Zwierzakomat ZOOLANDER 2.0 — automat z sześcioma boksami dla zwierząt i ekranem odbioru"
          fill
          preload
          sizes="(min-width: 1280px) 680px, (min-width: 768px) 52vw, 100vw"
          className="object-cover object-[58%_50%]"
        />
        {/* Blend the photo into the charcoal panel */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/10 to-transparent md:bg-gradient-to-r md:from-charcoal md:via-charcoal/15 md:to-transparent"
        />
        <div className="absolute right-3 bottom-3 sm:right-4 sm:bottom-4">
          <Badge tone="glass" dot pulse size="sm">
            Bezpieczny odbiór zwierząt 24/7
          </Badge>
        </div>
      </div>
    </section>
  );
}
