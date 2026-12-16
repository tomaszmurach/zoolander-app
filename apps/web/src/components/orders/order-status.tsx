import { Badge, type BadgeTone } from "@zoolander/ui";
import { ORDER_STATUS_LABELS, type DeliveryMethodId, type OrderStatus } from "@/data/mockData";

const STATUS_TONES: Record<OrderStatus, BadgeTone> = {
  "w-przygotowaniu": "warning",
  "gotowe-do-odbioru": "success",
  "w-drodze": "neutral",
  dostarczone: "outline",
};

export function OrderStatusBadge({ status, size = "md" }: { status: OrderStatus; size?: "sm" | "md" }) {
  return (
    <Badge tone={STATUS_TONES[status]} size={size} dot pulse={status === "w-przygotowaniu"}>
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}

/** Label for the estimated date, depending on how the order is delivered. */
export function estimateLabel(method: DeliveryMethodId, status: OrderStatus): string {
  if (status === "dostarczone") return method === "dostawa-do-mieszkania" ? "Dostarczono" : "Odebrano";
  if (method === "dostawa-do-mieszkania") return "Szacowana dostawa";
  return "Szacowany odbiór";
}

const PICKUP_STEPS = ["Przyjęte", "W przygotowaniu", "Gotowe do odbioru", "Odebrane"];
const COURIER_STEPS = ["Przyjęte", "W przygotowaniu", "W drodze", "Dostarczone"];

const STATUS_STEP: Record<OrderStatus, number> = {
  "w-przygotowaniu": 1,
  "gotowe-do-odbioru": 2,
  "w-drodze": 2,
  dostarczone: 3,
};

export function orderProgress(method: DeliveryMethodId, status: OrderStatus): { steps: string[]; current: number } {
  return {
    steps: method === "dostawa-do-mieszkania" ? COURIER_STEPS : PICKUP_STEPS,
    current: STATUS_STEP[status],
  };
}
