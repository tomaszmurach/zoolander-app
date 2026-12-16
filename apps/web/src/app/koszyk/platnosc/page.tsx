import type { Metadata } from "next";
import { PaymentView } from "@/components/checkout/payment-view";

export const metadata: Metadata = { title: "Płatność" };

export default function PaymentPage() {
  return <PaymentView />;
}
