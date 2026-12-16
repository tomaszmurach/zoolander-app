import type { Metadata } from "next";
import { DeliveryView } from "@/components/checkout/delivery-view";

export const metadata: Metadata = { title: "Dostawa" };

export default function DeliveryPage() {
  return <DeliveryView />;
}
