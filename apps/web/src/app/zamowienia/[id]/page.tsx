import type { Metadata } from "next";
import { OrderDetails } from "@/components/orders/order-details";

interface OrderPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nowe?: string | string[] }>;
}

export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `Zamówienie #${id}` };
}

/** Orders live in the browser (localStorage), so the page renders client-side from the store. */
export default async function OrderPage({ params, searchParams }: OrderPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return <OrderDetails id={decodeURIComponent(id)} justPlaced={query.nowe === "1"} />;
}
