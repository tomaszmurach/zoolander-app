# Zoolander 2.0 — Interactive Presentation Mockup

## Project Overview
This is a **functional frontend-only mockup** of the **Zoolander 2.0** online pet store and **Zwierzakomat** (automated smart pet pickup locker) platform, created for a live presentation and interactive click-through by students (mobile via QR code on flyers + desktop projector).

### Architectural Constraints
- **Frontend-only functional mockup:** Do not implement a backend, database, external service integrations, or a persistent user account/authentication system.
- **Local state:** Cart, promo codes, and placed orders must work locally in the browser (`localStorage` synced safely without SSR hydration mismatches, using React Context or Zustand) with pre-seeded demo data and a discreet reset option in the footer.
- **Language:** All user-facing copy, labels, navigation, product/animal descriptions, and order statuses must be in **Polish**.

## Tech Stack & Deployment
- **Monorepo:** Turborepo (`pnpm` workspaces)
  - `apps/web`: Next.js (App Router), TypeScript (`strict: true`), Tailwind CSS
  - `packages/ui`: Reusable, cleanly typed UI components (`Button`, `Card`, `Badge`, `Input`, `QuantityStepper`, `RadioOptionCard`, `LiveStreamMockup`, `PriceSummary`, `Navbar`, `BottomNav`, `SectionHeader`)
- **Containerization & TLS (Debian Linux VM):**
  - Multi-stage `Dockerfile` using `turbo prune web --docker` and Next.js `output: "standalone"`.
  - `docker-compose.yml` running `web` (Next.js) behind `caddy:2-alpine` on ports `80` and `443`.
  - `Caddyfile` reading `{$DOMAIN:localhost}` from `.env` for automatic Let's Encrypt TLS once the domain is provided.
  - Include `.env.example` and a concise `DEPLOY.md` with setup commands for Debian.

## Visual Direction & Color System
The design combines a **clean white motive** for everyday browsing with the **dark charcoal, architectural aesthetic of the Zoolander 2.0 Zwierzakomat** (dark matte graphite hardware, crisp white/off-white typography, subtle warm LED light accents, and green locker status indicators).

- **Light Surfaces (White Motive — primary canvas):**
  - Page background: `#FFFFFF`
  - Soft surface / subtle cards: `#F7F7F5` (warm alabaster off-white)
  - Borders / hairlines: `#E4E6EA`
- **Primary Brand Dark Grey (from Zwierzakomat hardware):**
  - Primary brand / CTA / dark showcase sections: `#1A1D21` (deep matte charcoal)
  - Hover / elevated dark surface: `#272B31`
  - Muted dark border (on dark cards): `#343A42`
  - Secondary body text: `#525866`
- **Subtle Functional Accents:**
  - Warm LED highlight (for subtle borders/captions on dark Zwierzakomat sections): `#E6DEC8`
  - Locker status green (for `Dostępny`, `LIVE`, active telemetry indicators): `#22C55E`
- **Typography:**
  - Display / Brand Serif (`Cormorant Garamond` or `Playfair Display` via `next/font/google`): used for the `ZOOLANDER 2.0` wordmark, hero titles, and Zwierzakomat headings to match the premium hardware branding.
  - UI Sans-Serif (`Inter` or `Plus Jakarta Sans` via `next/font/google`): used for navigation, cards, forms, prices, and body copy.
- **Hero / Brand Asset:**
  - Expect the provided Zwierzakomat visualization at `apps/web/public/images/zwierzakomat.png`.
  - Feature it prominently in a dark-charcoal hero/showcase section on the Home page (with subtle dark gradient overlay, crisp white serif heading *"Nowy sposób na większe początki"*, and a CTA to explore available animals or learn how Zwierzakomat works) and on the dedicated `/zwierzakomat` page.
- **Responsive Layout:** Mobile-first (clean at `390px` width for QR code visitors) with a balanced desktop view (`1280px–1440px`). Sticky bottom navigation on mobile; clean top navigation bar on desktop.

## Navigation & Pages
Main navigation items: **Sklep** (`/`), **Koszyk** (`/koszyk`, with live item count badge), **Zamówienia** (`/zamowienia`), **Zwierzakomat** (`/zwierzakomat`).

1. **Strona główna (`/`)**
   - Header with `ZOOLANDER 2.0` serif wordmark and live search bar (`Wyszukaj zwierzę lub produkt...`).
   - Category filter pills: `Wszystkie`, `Zwierzęta`, `Karmy`, `Akcesoria`.
   - **Zwierzakomat 2.0 Showcase Card:** Compact dark-charcoal editorial banner displaying `/images/zwierzakomat.png`, tagline *"Bezpieczny odbiór zwierząt 24/7"*, and link to `/zwierzakomat`.
   - **Przygotowane dla Ciebie:** Grid/carousel of featured animals and starter products.
   - **Promocje:** Discounted accessories/food items with crossed-out original price and quick add-to-cart action.

2. **Katalog Zwierząt i Produktów (`/sklep` lub sekcja na `/`)**
   - Pre-seeded animals (consistent with the brand mascot and Zwierzakomat compartments):
     - **Albert** — Świnka morska (maskotka marki), 5 mies., 0,9 kg, Boks #01, dostępny.
     - **Borys** — Królik miniaturowy, 4 mies., 1,4 kg, Boks #02, dostępny.
     - **Milo** — Myszoskoczek, 3 mies., 0,1 kg, Boks #03, dostępny.
     - **Luna** — Szynszyla standard, 6 mies., 0,6 kg, Boks #04, dostępny.
     - **Piotr** — Gołąb ozdobny, 1 rok, 0,5 kg, dostępny.
     - **Karmel** — Królik baranek, 5 mies., 1,6 kg, **status: Niedostępny** (to showcase the unavailable state).
   - Pre-seeded accessories & food: `Karma dla psa — Kurczak, 5 kg (60,00 zł)`, `Zabawka sznur — Rozmiar M (39,99 zł)`, `Pasta do zębów dla psa — 200 ml (49,99 zł)`, `Zestaw startowy dla gryzoni (119,00 zł)`.
   - Use clean local/placeholder imagery so nothing breaks offline or during the live demo.

3. **Szczegóły Zwierzęcia (`/zwierzeta/[slug]`)**
   - Displays animal name (serif heading), species/age/weight/price metadata, description, and locker assignment.
   - **Live-Stream Webcam Mockup (`LiveStreamMockup` component in `packages/ui`):**
     - Interactive dark-charcoal viewer frame (matching the Zwierzakomat display vibe) with tabs to switch between **Zdjęcie** and **Podgląd na żywo (Kamera 24/7)**.
     - Shows a pulsing green/red `LIVE` badge, camera switcher (`Kamera 01 — Boks`, `Kamera 02 — Wybieg`), simulated live clock, environmental telemetry badges (`21.5°C`, `Świeże powietrze`, `Woda: OK`, `Światło dzienne`), and non-functional/toggleable UI controls (mute, fullscreen, refresh).
     - Clear mockup indicator: *"Podgląd demonstracyjny — integracja z zewnętrznym serwisem kamer w kolejnym etapie"*.
     - Expose clean TypeScript props (`streamUrl?: string`, `lockerNumber: string`, `animalName: string`, `telemetry?: TelemetryData`) so a real streaming service can be plugged in later.
   - **Available state:** `"← Powrót"` (secondary white/outline) and `"Do koszyka"` (primary dark charcoal `#1A1D21`).
   - **Unavailable state:** Prominent `"Produkt Niedostępny"` status card in place of add-to-cart, with a primary dark charcoal `"← Powrót"` button.

4. **Koszyk i Checkout (`/koszyk`, `/koszyk/dostawa`, `/koszyk/platnosc`)**
   - **Krok 1 — Koszyk (`/koszyk`):** Item cards with `- / qty / +` stepper, delete button, dynamically calculated line totals and grand total. Working promo code field (`ZOO2026` applies a 10% discount with confirmation message). Primary CTA: `Przejdź do wyboru dostawy`.
   - **Krok 2 — Dostawa (`/koszyk/dostawa`):** Shipping form with quick-fill or default Polish demo values (`Anna Kowalska`, `Koszykowa 01, 4`, `01-111 Warszawa`) + radio cards for delivery method:
     - `Zwierzakomat` (Gratis — includes selector for pickup location, e.g., `Koszykowa 01, Warszawa — Boks z kontrolą klimatu`)
     - `Odbiór w sklepie` (Gratis)
     - `Dostawa do mieszkania` (`19,99 zł`, specialized pet transport)
     - Dynamic price summary card + `Wróć do koszyka` / `Przejdź do płatności`.
   - **Krok 3 — Płatność (`/koszyk/platnosc`):** Radio cards for `Blik` (displays 6-digit code input `000 000`), `Karta płatnicza`, `Przelew online`, `Portfel mobilny`. Clicking `Zapłać` shows a brief simulated processing state, saves a new order locally (e.g., `#102`), empties the cart, and navigates to `/zamowienia/[id]`.

5. **Zamówienia (`/zamowienia` & `/zamowienia/[id]`)**
   - Grouped into `Twoje zamówienia` (pre-seeded `#101 — W przygotowaniu` plus any new orders created during the demo) and `Archiwalne` (`#91 — Dostarczone`, `#10 — Dostarczone`).
   - **Podsumowanie zamówienia (`/zamowienia/[id]`):** Order number, order date, status badge, estimated delivery/pickup date, pickup address (`Koszykowa 01, Warszawa`), ordered items list, and a visual **mock QR code** card (`Zeskanuj kod QR przy Zwierzakomacie, aby otworzyć skrytkę`).

6. **Zwierzakomat (`/zwierzakomat`)**
   - Dedicated dark-accent showcase page featuring `/images/zwierzakomat.png`, the tagline *"Nowy sposób na większe początki"*, a 3-step guide (*Zamów online → Otrzymaj kod QR → Odbierz bezpiecznie*), and the 5 welfare standards (*Kontrolowana temperatura*, *Świeże powietrze*, *Stały dostęp do wody*, *Światło dzienne*, *Monitoring 24/7*).

## Visual Testing & Quality Verification
- Test the built interface visually using Playwright across both **mobile (`390x844`)** and **desktop (`1440x900`)** viewports.
- Inspect screenshots of every key screen (Home with Zwierzakomat hero, Animal Details with Live Cam mockup, Unavailable Animal, Cart with `ZOO2026` applied, Delivery, Payment, Order Summary with QR code, and `/zwierzakomat`).
- Verify visual coherence (consistent dark grey `#1A1D21` / white `#FFFFFF` / warm off-white `#F7F7F5` tokens, crisp contrast, zero horizontal scroll, zero console/hydration errors, and clean reusable components from `packages/ui`).