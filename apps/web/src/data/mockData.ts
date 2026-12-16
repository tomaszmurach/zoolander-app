/**
 * Zoolander 2.0 — local mock dataset (frontend-only demo).
 *
 * All prices are integers in grosze (1 zł = 100 gr) to avoid floating-point
 * rounding. All dates are ISO-8601 strings with an explicit Warsaw offset.
 * Every image lives in /public/images — nothing depends on external URLs.
 */

import type { TelemetryData } from "@zoolander/ui";

/* -------------------------------------------------------------------------- */
/* Shared                                                                     */
/* -------------------------------------------------------------------------- */

export interface ImageAsset {
  src: string;
  alt: string;
}

export type CatalogCategory = "zwierzeta" | "karmy" | "akcesoria";

export const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  zwierzeta: "Zwierzęta",
  karmy: "Karmy",
  akcesoria: "Akcesoria",
};

export type AvailabilityStatus = "dostepny" | "niedostepny";

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  dostepny: "Dostępny",
  niedostepny: "Niedostępny",
};

/* -------------------------------------------------------------------------- */
/* Locations                                                                  */
/* -------------------------------------------------------------------------- */

export interface PickupLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  description: string;
  /** Number of climate-controlled boxes in the machine. */
  boxes: number;
}

export const PICKUP_LOCATIONS: PickupLocation[] = [
  {
    id: "koszykowa",
    name: "Zwierzakomat Koszykowa",
    address: "Koszykowa 01",
    city: "Warszawa",
    description: "Boks z kontrolą klimatu",
    boxes: 6,
  },
  {
    id: "zlota",
    name: "Zwierzakomat Złota",
    address: "Złota 44",
    city: "Warszawa",
    description: "Boks z kontrolą klimatu",
    boxes: 6,
  },
  {
    id: "mokotowska",
    name: "Zwierzakomat Mokotowska",
    address: "Mokotowska 12",
    city: "Warszawa",
    description: "Boks z kontrolą klimatu · parking",
    boxes: 4,
  },
];

export const MAIN_PICKUP_LOCATION = PICKUP_LOCATIONS[0] as PickupLocation;

export const STORE_INFO = {
  name: "Salon ZOOLANDER 2.0",
  address: "Koszykowa 01",
  city: "Warszawa",
  openingHours: "pon.–sob. 8:00–20:00",
} as const;

/* -------------------------------------------------------------------------- */
/* Animals                                                                    */
/* -------------------------------------------------------------------------- */

export type AnimalPickup =
  | { type: "zwierzakomat"; locationId: string; lockerNumber: string }
  | { type: "sklep"; enclosure: string };

export interface AnimalCare {
  diet: string;
  habitat: string;
  lifespan: string;
}

export interface Animal {
  kind: "animal";
  id: string;
  slug: string;
  name: string;
  species: string;
  /** Short highlight shown as a badge, e.g. "Maskotka marki". */
  highlight?: string;
  ageMonths: number;
  weightKg: number;
  priceGrosze: number;
  status: AvailabilityStatus;
  pickup: AnimalPickup;
  description: string;
  traits: string[];
  care: AnimalCare;
  image: ImageAsset;
  telemetry: TelemetryData;
  /** Shown in "Przygotowane dla Ciebie". */
  featured: boolean;
  /** Explanation shown when the animal is unavailable. */
  unavailableNote?: string;
}

export const ANIMALS: Animal[] = [
  {
    kind: "animal",
    id: "zw-albert",
    slug: "albert",
    name: "Albert",
    species: "Świnka morska",
    highlight: "Maskotka marki",
    ageMonths: 5,
    weightKg: 0.9,
    priceGrosze: 14900,
    status: "dostepny",
    pickup: { type: "zwierzakomat", locationId: "koszykowa", lockerNumber: "01" },
    description:
      "Albert to rudo-biała świnka morska i oficjalna maskotka ZOOLANDER 2.0. Jest ciekawski, łagodny i głośno „pogwizduje”, gdy tylko usłyszy szelest siana. Świetnie odnajdzie się w domu z dziećmi — uwielbia spokojne głaskanie i wspólne chrupanie warzyw.",
    traits: ["Łagodny", "Towarzyski", "Idealny na start"],
    care: {
      diet: "Siano bez ograniczeń, świeże warzywa, witamina C",
      habitat: "Klatka min. 120 × 60 cm, najlepiej w parze",
      lifespan: "5–8 lat",
    },
    image: {
      src: "/images/zwierzeta/albert.webp",
      alt: "Albert — rudo-biała świnka morska w boksie Zwierzakomatu",
    },
    telemetry: { temperatureC: 21.5, humidityPct: 52, freshAir: true, waterOk: true, daylight: true },
    featured: true,
  },
  {
    kind: "animal",
    id: "zw-borys",
    slug: "borys",
    name: "Borys",
    species: "Królik miniaturowy",
    ageMonths: 4,
    weightKg: 1.4,
    priceGrosze: 29900,
    status: "dostepny",
    pickup: { type: "zwierzakomat", locationId: "koszykowa", lockerNumber: "02" },
    description:
      "Borys to energiczny królik miniaturowy o charakterystycznym czarno-białym umaszczeniu. Szybko uczy się korzystać z kuwety, a codzienny wybieg po mieszkaniu to dla niego najlepsza zabawa. Ceni towarzystwo i chętnie przybiega na zawołanie — zwłaszcza po smakołyk.",
    traits: ["Energiczny", "Ciekawski", "Uczy się kuwety"],
    care: {
      diet: "Siano, zielenina, granulat dla królików",
      habitat: "Kojec min. 150 × 70 cm + codzienny wybieg",
      lifespan: "8–12 lat",
    },
    image: {
      src: "/images/zwierzeta/borys.webp",
      alt: "Borys — czarno-biały królik miniaturowy w boksie Zwierzakomatu",
    },
    telemetry: { temperatureC: 20.8, humidityPct: 48, freshAir: true, waterOk: true, daylight: true },
    featured: true,
  },
  {
    kind: "animal",
    id: "zw-milo",
    slug: "milo",
    name: "Milo",
    species: "Myszoskoczek",
    ageMonths: 3,
    weightKg: 0.1,
    priceGrosze: 6900,
    status: "dostepny",
    pickup: { type: "zwierzakomat", locationId: "koszykowa", lockerNumber: "03" },
    description:
      "Milo to zwinny myszoskoczek, który najchętniej kopie tunele i buduje gniazdo z siana. Jest czysty, praktycznie bezwonny i aktywny w ciągu dnia — idealny dla osób, które lubią obserwować naturalne zachowania zwierząt.",
    traits: ["Aktywny w dzień", "Bezwonny", "Łatwy w opiece"],
    care: {
      diet: "Mieszanka ziaren i nasion, odrobina warzyw",
      habitat: "Terrarium z grubą warstwą ściółki do kopania",
      lifespan: "3–4 lata",
    },
    image: {
      src: "/images/zwierzeta/milo.webp",
      alt: "Milo — rudy myszoskoczek przy drewnianym domku",
    },
    telemetry: { temperatureC: 22.1, humidityPct: 45, freshAir: true, waterOk: true, daylight: true },
    featured: true,
  },
  {
    kind: "animal",
    id: "zw-luna",
    slug: "luna",
    name: "Luna",
    species: "Szynszyla standard",
    ageMonths: 6,
    weightKg: 0.6,
    priceGrosze: 44900,
    status: "dostepny",
    pickup: { type: "zwierzakomat", locationId: "koszykowa", lockerNumber: "04" },
    description:
      "Luna to szynszyla o niezwykle miękkim, srebrzystym futrze. Najaktywniejsza jest wieczorem — wtedy skacze po półkach i z zapałem bierze kąpiele w piasku. Potrzebuje chłodniejszego, spokojnego miejsca, dlatego jej boks utrzymuje niższą temperaturę.",
    traits: ["Wieczorny tryb", "Delikatna", "Kąpiele piaskowe"],
    care: {
      diet: "Siano, granulat dla szynszyli, suszone zioła",
      habitat: "Wysoka klatka z półkami, temperatura 16–22°C",
      lifespan: "10–15 lat",
    },
    image: {
      src: "/images/zwierzeta/luna.webp",
      alt: "Luna — srebrzysta szynszyla w boksie Zwierzakomatu",
    },
    telemetry: { temperatureC: 18.9, humidityPct: 40, freshAir: true, waterOk: true, daylight: true },
    featured: true,
  },
  {
    kind: "animal",
    id: "zw-piotr",
    slug: "piotr",
    name: "Piotr",
    species: "Gołąb ozdobny",
    ageMonths: 12,
    weightKg: 0.5,
    priceGrosze: 18900,
    status: "dostepny",
    pickup: { type: "sklep", enclosure: "01" },
    description:
      "Piotr to dostojny gołąb ozdobny z opalizującym, zielono-fioletowym upierzeniem na szyi. Jest spokojny, oswojony z człowiekiem i najlepiej czuje się w przestronnej wolierze. Ptaki nie trafiają do Zwierzakomatu — Piotra odbierzesz osobiście w salonie przy Koszykowej.",
    traits: ["Spokojny", "Oswojony", "Piękne upierzenie"],
    care: {
      diet: "Mieszanka ziaren dla gołębi, grit, świeża woda",
      habitat: "Woliera lub gołębnik z miejscem do lotu",
      lifespan: "10–15 lat",
    },
    image: {
      src: "/images/zwierzeta/piotr.svg",
      alt: "Piotr — szary gołąb ozdobny na drewnianej żerdzi",
    },
    telemetry: { temperatureC: 19.5, humidityPct: 50, freshAir: true, waterOk: true, daylight: true },
    featured: false,
  },
  {
    kind: "animal",
    id: "zw-karmel",
    slug: "karmel",
    name: "Karmel",
    species: "Królik baranek",
    ageMonths: 5,
    weightKg: 1.6,
    priceGrosze: 32900,
    status: "niedostepny",
    pickup: { type: "zwierzakomat", locationId: "koszykowa", lockerNumber: "06" },
    description:
      "Karmel to przytulaśny królik baranek o karmelowym futrze i charakterystycznych, opadających uszach. Jest spokojny, cierpliwy i uwielbia drapanie za uchem.",
    traits: ["Przytulaśny", "Spokojny", "Opadające uszy"],
    care: {
      diet: "Siano, zielenina, granulat dla królików",
      habitat: "Kojec min. 150 × 70 cm + codzienny wybieg",
      lifespan: "8–12 lat",
    },
    image: {
      src: "/images/zwierzeta/karmel.webp",
      alt: "Karmel — królik baranek o karmelowym futrze",
    },
    telemetry: { temperatureC: 21.0, humidityPct: 49, freshAir: true, waterOk: true, daylight: true },
    featured: false,
    unavailableNote:
      "Karmel został już zarezerwowany i wkrótce pojedzie do nowego domu. Zajrzyj do innych mieszkańców Zwierzakomatu — na pewno ktoś na Ciebie czeka.",
  },
];

/* -------------------------------------------------------------------------- */
/* Products                                                                   */
/* -------------------------------------------------------------------------- */

export type ProductCategory = Exclude<CatalogCategory, "zwierzeta">;

export interface Product {
  kind: "product";
  id: string;
  slug: string;
  name: string;
  /** Size / weight / variant, e.g. "5 kg", "Rozmiar M". */
  variant: string;
  category: ProductCategory;
  /** Who it is for, e.g. "Dla psa", "Dla gryzoni". */
  audience: string;
  priceGrosze: number;
  /** Regular price when the product is on promotion. */
  originalPriceGrosze?: number;
  description: string;
  image: ImageAsset;
  /** Shown in "Przygotowane dla Ciebie". */
  featured: boolean;
  /** Short marketing label, e.g. "Bestseller". */
  label?: string;
}

export const PRODUCTS: Product[] = [
  {
    kind: "product",
    id: "pr-karma-pies-kurczak",
    slug: "karma-dla-psa-kurczak",
    name: "Karma dla psa — Kurczak",
    variant: "5 kg",
    category: "karmy",
    audience: "Dla psa",
    priceGrosze: 6000,
    originalPriceGrosze: 7499,
    description: "Pełnoporcjowa karma sucha z kurczakiem i ryżem dla dorosłych psów wszystkich ras.",
    image: { src: "/images/produkty/karma-pies-kurczak.svg", alt: "Worek karmy dla psa o smaku kurczaka, 5 kg" },
    featured: false,
    label: "Bestseller",
  },
  {
    kind: "product",
    id: "pr-zabawka-sznur",
    slug: "zabawka-sznur",
    name: "Zabawka sznur",
    variant: "Rozmiar M",
    category: "akcesoria",
    audience: "Dla psa",
    priceGrosze: 3999,
    originalPriceGrosze: 4999,
    description: "Wytrzymały bawełniany sznur z węzłami — do aportowania, przeciągania i czyszczenia zębów.",
    image: { src: "/images/produkty/zabawka-sznur.svg", alt: "Bawełniany sznur do zabawy z dwoma węzłami, rozmiar M" },
    featured: false,
  },
  {
    kind: "product",
    id: "pr-pasta-do-zebow",
    slug: "pasta-do-zebow-dla-psa",
    name: "Pasta do zębów dla psa",
    variant: "200 ml",
    category: "akcesoria",
    audience: "Dla psa",
    priceGrosze: 4999,
    description: "Enzymatyczna pasta o smaku miętowym, bez fluoru — bezpieczna do połknięcia.",
    image: { src: "/images/produkty/pasta-do-zebow.svg", alt: "Tubka pasty do zębów dla psa, 200 ml" },
    featured: false,
  },
  {
    kind: "product",
    id: "pr-zestaw-startowy",
    slug: "zestaw-startowy-dla-gryzoni",
    name: "Zestaw startowy dla gryzoni",
    variant: "6 elementów",
    category: "akcesoria",
    audience: "Dla gryzoni",
    priceGrosze: 11900,
    description: "Drewniany domek, poidło, miska, siano, ściółka i poradnik — wszystko na pierwszy dzień w nowym domu.",
    image: { src: "/images/produkty/zestaw-startowy-gryzonie.svg", alt: "Zestaw startowy dla gryzoni z domkiem, poidłem i miską" },
    featured: true,
    label: "Na start",
  },
  {
    kind: "product",
    id: "pr-siano-premium",
    slug: "siano-lakowe-premium",
    name: "Siano łąkowe premium",
    variant: "1 kg",
    category: "karmy",
    audience: "Dla gryzoni i królików",
    priceGrosze: 2499,
    originalPriceGrosze: 2999,
    description: "Pachnące siano z pierwszego pokosu, bogate w włókno — podstawa diety królików i świnek morskich.",
    image: { src: "/images/produkty/siano-premium.svg", alt: "Kostka siana łąkowego premium, 1 kg" },
    featured: true,
  },
  {
    kind: "product",
    id: "pr-granulat-gryzonie",
    slug: "karma-dla-gryzoni-granulat",
    name: "Karma dla gryzoni — Granulat",
    variant: "2 kg",
    category: "karmy",
    audience: "Dla gryzoni",
    priceGrosze: 3499,
    description: "Granulat ziołowy z dodatkiem witaminy C — zapobiega wybiórczemu jedzeniu.",
    image: { src: "/images/produkty/karma-gryzonie-granulat.svg", alt: "Opakowanie granulatu dla gryzoni, 2 kg" },
    featured: true,
  },
  {
    kind: "product",
    id: "pr-poidlo-automatyczne",
    slug: "poidlo-automatyczne",
    name: "Poidło automatyczne",
    variant: "500 ml",
    category: "akcesoria",
    audience: "Dla gryzoni i królików",
    priceGrosze: 2999,
    originalPriceGrosze: 3699,
    description: "Szklane poidło ze stalowym ustnikiem i uchwytem — takie samo jak w boksach Zwierzakomatu.",
    image: { src: "/images/produkty/poidlo-automatyczne.svg", alt: "Szklane poidło automatyczne z uchwytem, 500 ml" },
    featured: true,
  },
  {
    kind: "product",
    id: "pr-smakolyki-marchewka",
    slug: "smakolyki-marchewka",
    name: "Smakołyki dla królika — Marchewka",
    variant: "150 g",
    category: "karmy",
    audience: "Dla królików",
    priceGrosze: 1499,
    description: "Suszone kawałki marchewki bez dodatku cukru — idealne jako nagroda podczas nauki.",
    image: { src: "/images/produkty/smakolyki-marchewka.svg", alt: "Słoik suszonych smakołyków marchewkowych, 150 g" },
    featured: false,
  },
];

/* -------------------------------------------------------------------------- */
/* Catalog helpers                                                            */
/* -------------------------------------------------------------------------- */

export type CatalogItem = Animal | Product;

export const CATALOG: CatalogItem[] = [...ANIMALS, ...PRODUCTS];

export function itemCategory(item: CatalogItem): CatalogCategory {
  return item.kind === "animal" ? "zwierzeta" : item.category;
}

export function isOnPromotion(item: CatalogItem): item is Product & { originalPriceGrosze: number } {
  return item.kind === "product" && item.originalPriceGrosze !== undefined && item.originalPriceGrosze > item.priceGrosze;
}

export function isAvailable(item: CatalogItem): boolean {
  return item.kind === "product" || item.status === "dostepny";
}

export function getAnimalBySlug(slug: string): Animal | undefined {
  return ANIMALS.find((a) => a.slug === slug);
}

export function getCatalogItemById(id: string): CatalogItem | undefined {
  return CATALOG.find((item) => item.id === id);
}

export function getPickupLocation(id: string): PickupLocation | undefined {
  return PICKUP_LOCATIONS.find((l) => l.id === id);
}

/** Featured mix for "Przygotowane dla Ciebie": animals first, then starter products. */
export const FEATURED_ITEMS: CatalogItem[] = [
  ...ANIMALS.filter((a) => a.featured && a.status === "dostepny"),
  ...PRODUCTS.filter((p) => p.featured),
];

export const PROMOTED_PRODUCTS = PRODUCTS.filter(isOnPromotion);

/* -------------------------------------------------------------------------- */
/* Checkout constants                                                         */
/* -------------------------------------------------------------------------- */

export const PROMO_CODES: Record<string, { percentOff: number; label: string }> = {
  ZOO2026: { percentOff: 10, label: "Rabat 10% na całe zamówienie" },
};

export type DeliveryMethodId = "zwierzakomat" | "odbior-w-sklepie" | "dostawa-do-mieszkania";

export interface DeliveryMethod {
  id: DeliveryMethodId;
  label: string;
  description: string;
  priceGrosze: number;
}

export const DELIVERY_METHODS: Record<DeliveryMethodId, DeliveryMethod> = {
  zwierzakomat: {
    id: "zwierzakomat",
    label: "Zwierzakomat",
    description: "Odbiór 24/7 z boksu z kontrolą klimatu",
    priceGrosze: 0,
  },
  "odbior-w-sklepie": {
    id: "odbior-w-sklepie",
    label: "Odbiór w sklepie",
    description: "Salon przy Koszykowej, pon.–sob. 8:00–20:00",
    priceGrosze: 0,
  },
  "dostawa-do-mieszkania": {
    id: "dostawa-do-mieszkania",
    label: "Dostawa do mieszkania",
    description: "Specjalistyczny transport zwierząt z opiekunem",
    priceGrosze: 1999,
  },
};

export type PaymentMethodId = "blik" | "karta" | "przelew" | "portfel";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodId, string> = {
  blik: "Blik",
  karta: "Karta płatnicza",
  przelew: "Przelew online",
  portfel: "Portfel mobilny",
};

export interface CustomerDetails {
  fullName: string;
  street: string;
  postalCode: string;
  city: string;
}

export const DEMO_CUSTOMER: CustomerDetails = {
  fullName: "Anna Kowalska",
  street: "Koszykowa 01, 4",
  postalCode: "01-111",
  city: "Warszawa",
};

/* -------------------------------------------------------------------------- */
/* Orders                                                                     */
/* -------------------------------------------------------------------------- */

export type OrderStatus = "w-przygotowaniu" | "gotowe-do-odbioru" | "w-drodze" | "dostarczone";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  "w-przygotowaniu": "W przygotowaniu",
  "gotowe-do-odbioru": "Gotowe do odbioru",
  "w-drodze": "W drodze",
  dostarczone: "Dostarczone",
};

/** Snapshot of an item at the time of purchase. */
export interface OrderLine {
  itemId: string;
  kind: CatalogItem["kind"];
  name: string;
  variant?: string;
  quantity: number;
  unitPriceGrosze: number;
  image: ImageAsset;
}

export interface OrderDelivery {
  method: DeliveryMethodId;
  /** Set for Zwierzakomat pickup. */
  locationId?: string;
  lockerNumber?: string;
  /** Human-readable pickup or delivery address. */
  address: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  /** Estimated pickup / delivery date. */
  estimatedAt: string;
  customer: CustomerDetails;
  delivery: OrderDelivery;
  payment: PaymentMethodId;
  lines: OrderLine[];
  promoCode?: string;
  discountGrosze: number;
  deliveryGrosze: number;
}

function lineFor(id: string, quantity: number, unitPriceGrosze?: number): OrderLine {
  const item = getCatalogItemById(id);
  if (!item) throw new Error(`Unknown catalog item: ${id}`);
  return {
    itemId: item.id,
    kind: item.kind,
    name: item.name,
    variant: item.kind === "product" ? item.variant : item.species,
    quantity,
    unitPriceGrosze: unitPriceGrosze ?? item.priceGrosze,
    image: item.image,
  };
}

export const SEED_ORDERS: Order[] = [
  {
    id: "101",
    createdAt: "2026-12-15T10:24:00+01:00",
    status: "w-przygotowaniu",
    estimatedAt: "2026-12-18T12:00:00+01:00",
    customer: DEMO_CUSTOMER,
    delivery: {
      method: "zwierzakomat",
      locationId: "koszykowa",
      lockerNumber: "05",
      address: "Koszykowa 01, Warszawa",
    },
    payment: "blik",
    lines: [lineFor("pr-karma-pies-kurczak", 1), lineFor("pr-zabawka-sznur", 1), lineFor("pr-pasta-do-zebow", 1)],
    discountGrosze: 0,
    deliveryGrosze: 0,
  },
  {
    id: "91",
    createdAt: "2026-11-21T18:05:00+01:00",
    status: "dostarczone",
    estimatedAt: "2026-11-24T16:00:00+01:00",
    customer: DEMO_CUSTOMER,
    delivery: {
      method: "dostawa-do-mieszkania",
      address: "Koszykowa 01, 4, 01-111 Warszawa",
    },
    payment: "karta",
    lines: [lineFor("pr-zestaw-startowy", 1), lineFor("pr-granulat-gryzonie", 1)],
    promoCode: "ZOO2026",
    discountGrosze: 1540,
    deliveryGrosze: 1999,
  },
  {
    id: "10",
    createdAt: "2026-03-08T12:40:00+01:00",
    status: "dostarczone",
    estimatedAt: "2026-03-09T10:00:00+01:00",
    customer: DEMO_CUSTOMER,
    delivery: {
      method: "odbior-w-sklepie",
      address: "Koszykowa 01, Warszawa",
    },
    payment: "przelew",
    lines: [lineFor("pr-siano-premium", 2, 2999), lineFor("pr-smakolyki-marchewka", 1)],
    discountGrosze: 0,
    deliveryGrosze: 0,
  },
];

export function orderSubtotal(order: Pick<Order, "lines">): number {
  return order.lines.reduce((sum, line) => sum + line.unitPriceGrosze * line.quantity, 0);
}

export function orderTotal(order: Pick<Order, "lines" | "discountGrosze" | "deliveryGrosze">): number {
  return orderSubtotal(order) - order.discountGrosze + order.deliveryGrosze;
}

export function isArchivedOrder(order: Pick<Order, "status">): boolean {
  return order.status === "dostarczone";
}
