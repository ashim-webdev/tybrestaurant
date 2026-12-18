/**
 * ORDERS — placed at /checkout, stored in MongoDB (`orders`).
 *
 * The browser only sends which dishes and how many (cart keys like
 * "shawarma/chicken-2-sausage"). Names and prices are looked up here from the
 * live menu, so a tampered cart can't change what anything costs.
 *
 * Each order gets a short code for people ("TYB-4K7Q2") and a long random
 * token for its tracking link (/order/<token>), which can't be guessed.
 * Admins move it along: received → preparing → ready / on the way → completed.
 */
import { randomBytes } from "crypto";
import { ObjectId } from "mongodb";
import { getDb, withRetry } from "./db";
import { getMenu } from "./dishes";

import type { Fulfilment, Order, OrderLine, OrderStatus, Payment } from "./orders-shared";
export * from "./orders-shared";

type OrderDoc = {
  _id: ObjectId;
  code: string;
  token: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: Date }[];
  fulfilment: Fulfilment;
  payment: Payment;
  customer: { name: string; phone: string; email?: string };
  address?: string;
  landmark?: string;
  notes?: string;
  items: OrderLine[];
  subtotal: number;
  userId?: string;
  createdAt: Date;
};

export type NewOrder = {
  fulfilment: Fulfilment;
  payment: Payment;
  customer: { name: string; phone: string; email?: string };
  address?: string;
  landmark?: string;
  notes?: string;
  items: { key: string; qty: number }[];
  userId?: string;
};

export class OrderError extends Error {}

let indexReady: Promise<unknown> | undefined;
async function collection() {
  const col = (await getDb()).collection<OrderDoc>("orders");
  indexReady ??= Promise.all([
    col.createIndex({ token: 1 }, { unique: true }),
    col.createIndex({ code: 1 }, { unique: true }),
    col.createIndex({ createdAt: -1 }),
    col.createIndex({ userId: 1, createdAt: -1 }),
  ]).catch((e) => {
    indexReady = undefined;
    throw e;
  });
  await indexReady;
  return col;
}

function toOrder(d: OrderDoc): Order {
  const { _id, createdAt, history, ...rest } = d;
  return {
    ...rest,
    id: _id.toString(),
    createdAt: createdAt.toISOString(),
    history: history.map((h) => ({ status: h.status, at: h.at.toISOString() })),
  };
}

// No 0/O or 1/I, so codes read clearly over the phone.
const CODE_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function makeCode() {
  const bytes = randomBytes(5);
  return "TYB-" + Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
}

export async function createOrder(input: NewOrder): Promise<Order> {
  // Price everything from the live menu.
  const menu = await getMenu();
  const prices = new Map<string, Omit<OrderLine, "qty">>();
  for (const c of menu) {
    for (const it of c.items) {
      prices.set(`${c.slug}/${it.slug}`, { key: `${c.slug}/${it.slug}`, name: it.name, category: c.title, unitPrice: it.price, unit: it.unit, image: it.image });
    }
  }

  const merged = new Map<string, number>();
  for (const { key, qty } of input.items) merged.set(key, Math.min(50, (merged.get(key) ?? 0) + qty));

  const items: OrderLine[] = [];
  const gone: string[] = [];
  for (const [key, qty] of merged) {
    const p = prices.get(key);
    if (p) items.push({ ...p, qty });
    else gone.push(key);
  }
  if (gone.length) throw new OrderError("Something in your cart is no longer on the menu. Please remove it and try again.");
  if (!items.length) throw new OrderError("Your cart is empty.");

  const now = new Date();
  const doc: OrderDoc = {
    _id: new ObjectId(),
    code: makeCode(),
    token: randomBytes(18).toString("base64url"),
    status: "received",
    history: [{ status: "received", at: now }],
    fulfilment: input.fulfilment,
    payment: input.payment,
    customer: input.customer,
    address: input.fulfilment === "delivery" ? input.address : undefined,
    landmark: input.fulfilment === "delivery" ? input.landmark : undefined,
    notes: input.notes,
    items,
    subtotal: items.reduce((n, l) => n + l.unitPrice * l.qty, 0),
    userId: input.userId,
    createdAt: now,
  };

  const col = await collection();
  for (let attempt = 0; ; attempt++) {
    try {
      await col.insertOne(doc);
      return toOrder(doc);
    } catch (err) {
      // A clashing short code is very unlikely; just draw another.
      if ((err as { code?: number }).code === 11000 && attempt < 3) {
        doc.code = makeCode();
        continue;
      }
      throw err;
    }
  }
}

export async function getOrderByToken(token: string): Promise<Order | null> {
  if (!/^[\w-]{20,40}$/.test(token)) return null;
  const d = await withRetry(async () => (await collection()).findOne({ token }));
  return d ? toOrder(d) : null;
}

export type OrderFilter = "all" | "open" | OrderStatus;
const OPEN: OrderStatus[] = ["received", "preparing", "ready", "on_the_way"];

/** Admin list: newest first, optionally by status and a search over code, name, phone or email. */
export async function listOrders(opts: { filter?: OrderFilter; q?: string; limit?: number } = {}): Promise<Order[]> {
  const { filter = "all", q = "", limit = 100 } = opts;
  const query: Record<string, unknown> = {};
  if (filter === "open") query.status = { $in: OPEN };
  else if (filter !== "all") query.status = filter;
  const term = q.trim().slice(0, 60);
  if (term) {
    const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const digits = term.replace(/\D/g, "");
    query.$or = [
      { code: rx },
      { "customer.name": rx },
      { "customer.email": rx },
      // Phone numbers are saved as typed, so match the digits loosely ("0803 123" finds "0803-123-4567").
      ...(digits.length >= 3 ? [{ "customer.phone": new RegExp(digits.split("").join("\\D*")) }] : []),
    ];
  }
  const docs = await withRetry(async () => (await collection()).find(query).sort({ createdAt: -1 }).limit(limit).toArray());
  return docs.map(toOrder);
}

/** Start of today in Nigeria (WAT, UTC+1, no daylight saving). */
function startOfTodayLagos() {
  const now = new Date(Date.now() + 60 * 60 * 1000);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 60 * 60 * 1000);
}

/** Numbers for the top of /admin/orders. Sales exclude cancelled orders and delivery fees. */
export async function orderStats() {
  const col = await collection();
  const since = startOfTodayLagos();
  const [today, groups] = await withRetry(() =>
    Promise.all([
      col.find({ createdAt: { $gte: since } }, { projection: { status: 1, subtotal: 1 } }).toArray(),
      col.aggregate<{ _id: OrderStatus; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray(),
    ]),
  );
  const byStatus = Object.fromEntries(groups.map((g) => [g._id, g.n])) as Partial<Record<OrderStatus, number>>;
  const kept = today.filter((o) => o.status !== "cancelled");
  return {
    todayCount: kept.length,
    todaySales: kept.reduce((n, o) => n + o.subtotal, 0),
    open: OPEN.reduce((n, st) => n + (byStatus[st] ?? 0), 0),
    total: groups.reduce((n, g) => n + g.n, 0),
    byStatus,
  };
}

export async function ordersForUser(userId: string, limit = 50): Promise<Order[]> {
  const docs = await withRetry(async () => (await collection()).find({ userId }).sort({ createdAt: -1 }).limit(limit).toArray());
  return docs.map(toOrder);
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  if (!ObjectId.isValid(id)) return false;
  const res = await (await collection()).updateOne(
    { _id: new ObjectId(id), status: { $ne: status } },
    { $set: { status }, $push: { history: { status, at: new Date() } } },
  );
  return res.modifiedCount === 1;
}
