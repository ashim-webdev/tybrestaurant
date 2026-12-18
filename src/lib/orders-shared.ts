/** ORDER TYPES + LABELS — safe to use in the browser (no database code). */
export type Fulfilment = "delivery" | "pickup";
export type Payment = "cash" | "transfer";
export type OrderStatus = "received" | "preparing" | "ready" | "on_the_way" | "completed" | "cancelled";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  received: "Order received",
  preparing: "In the kitchen",
  ready: "Ready to collect",
  on_the_way: "On the way",
  completed: "Enjoy!",
  cancelled: "Cancelled",
};

/** The steps a customer sees on their tracker, by how they get the food. */
export const STEPS: Record<Fulfilment, OrderStatus[]> = {
  delivery: ["received", "preparing", "on_the_way", "completed"],
  pickup: ["received", "preparing", "ready", "completed"],
};

export type OrderLine = { key: string; name: string; category: string; unitPrice: number; unit?: string; qty: number; image: string };

export type Order = {
  id: string;
  code: string;
  token: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: string }[];
  fulfilment: Fulfilment;
  payment: Payment;
  customer: { name: string; phone: string; email?: string };
  address?: string;
  landmark?: string;
  notes?: string;
  items: OrderLine[];
  subtotal: number;
  userId?: string;
  createdAt: string;
};
