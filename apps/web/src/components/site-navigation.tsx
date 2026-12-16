"use client";

import { BottomNav, Navbar, type NavItem } from "@zoolander/ui";
import { PackageCheck, ShoppingBag, Store, Warehouse } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { selectCartCount, useShopHydrated, useShopStore } from "@/lib/shop-store";

function useNavItems(): NavItem[] {
  const hydrated = useShopHydrated();
  const count = useShopStore(selectCartCount);
  // Show the badge only after local state has loaded (avoids a seed-count flash).
  const cartCount = hydrated ? count : undefined;

  return [
    {
      href: "/",
      label: "Sklep",
      icon: <Store strokeWidth={1.75} />,
      matchPrefixes: ["/zwierzeta"],
    },
    { href: "/koszyk", label: "Koszyk", icon: <ShoppingBag strokeWidth={1.75} />, badge: cartCount },
    { href: "/zamowienia", label: "Zamówienia", icon: <PackageCheck strokeWidth={1.75} /> },
    { href: "/zwierzakomat", label: "Zwierzakomat", icon: <Warehouse strokeWidth={1.75} /> },
  ];
}

export function SiteHeader() {
  const pathname = usePathname();
  return <Navbar items={useNavItems()} pathname={pathname} LinkComponent={Link} />;
}

export function SiteBottomNav() {
  const pathname = usePathname();
  return <BottomNav items={useNavItems()} pathname={pathname} LinkComponent={Link} />;
}
