/**
 * AUTH — customer and admin accounts, stored in MongoDB (`users` collection).
 *
 * One login page for everyone. The account's role decides where it goes:
 *   admin    → /admin (menu management)
 *   customer → /account
 *
 * Who is an admin: any account whose email is listed in ADMIN_EMAILS
 * (.env.local, comma-separated). The role is re-checked against that list on
 * every login, so adding or removing an email there promotes or demotes the
 * account the next time it logs in. Everyone else who signs up is a customer.
 *
 * Passwords are hashed with scrypt (random salt per user). The session is an
 * httpOnly cookie "userId.expiry.signature", signed with AUTH_SECRET; the user
 * and role are always re-read from the database, never trusted from the cookie.
 */
import { createHash, createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { cache } from "react";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { getDb, hasDatabase } from "./db";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export type Role = "admin" | "customer";

type UserDoc = {
  _id: ObjectId;
  name: string;
  email: string; // stored lower-case
  phone?: string;
  passwordHash: string; // "scrypt$<salt hex>$<hash hex>"
  role: Role;
  createdAt: Date;
  lastLoginAt?: Date;
};

export type User = { id: string; name: string; email: string; phone?: string; role: Role; createdAt: string };

const COOKIE = "tyb_session";
const MAX_AGE_S = 60 * 60 * 24 * 14; // two weeks

/* ---------- helpers ---------- */

function secret() {
  const s = process.env.AUTH_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function normaliseEmail(email: string) {
  return email.trim().toLowerCase();
}

function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map(normaliseEmail)
    .filter(Boolean);
}

export function roleFor(email: string): Role {
  return adminEmails().includes(normaliseEmail(email)) ? "admin" : "customer";
}

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [algo, saltHex, hashHex] = stored.split("$");
  if (algo !== "scrypt" || !saltHex || !hashHex) return false;
  const hash = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(hashHex, "hex");
  return hash.length === expected.length && timingSafeEqual(hash, expected);
}

const toUser = (u: UserDoc): User => ({
  id: u._id.toString(),
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  createdAt: u.createdAt.toISOString(),
});

let indexesReady: Promise<unknown> | undefined;
async function users() {
  const col = (await getDb()).collection<UserDoc>("users");
  indexesReady ??= col.createIndex({ email: 1 }, { unique: true }).catch((e) => {
    indexesReady = undefined;
    throw e;
  });
  await indexesReady;
  return col;
}

/* ---------- accounts ---------- */

export class AuthError extends Error {}

export async function createAccount(input: { name: string; email: string; phone: string; password: string }) {
  const col = await users();
  const email = normaliseEmail(input.email);
  const doc: UserDoc = {
    _id: new ObjectId(),
    name: input.name,
    email,
    phone: input.phone,
    passwordHash: await hashPassword(input.password),
    role: roleFor(email),
    createdAt: new Date(),
    lastLoginAt: new Date(),
  };
  try {
    await col.insertOne(doc);
  } catch (err) {
    if ((err as { code?: number }).code === 11000) throw new AuthError("An account with that email already exists.");
    throw err;
  }
  return toUser(doc);
}

/** Checks email + password. Returns the user (with the role refreshed from ADMIN_EMAILS) or null. */
export async function authenticate(email: string, password: string) {
  const col = await users();
  const doc = await col.findOne({ email: normaliseEmail(email) });
  if (!doc) {
    await hashPassword(password); // same work either way, so timing doesn't reveal which emails exist
    return null;
  }
  if (!(await verifyPassword(password, doc.passwordHash))) return null;
  const role = roleFor(doc.email);
  await col.updateOne({ _id: doc._id }, { $set: { role, lastLoginAt: new Date() } });
  return toUser({ ...doc, role });
}

/* ---------- sessions ---------- */

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export async function startSession(userId: string) {
  const payload = `${userId}.${Date.now() + MAX_AGE_S * 1000}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The logged-in user for this request, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!hasDatabase()) return null;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [id, expires, sig] = raw.split(".");
  if (!id || !expires || !sig || Number(expires) < Date.now()) return null;
  if (!safeEqual(sig, sign(`${id}.${expires}`)) || !ObjectId.isValid(id)) return null;
  try {
    const doc = await (await users()).findOne({ _id: new ObjectId(id) });
    return doc ? toUser(doc) : null;
  } catch (err) {
    console.error("[auth] could not load the session user:", err);
    return null;
  }
});

export async function isAdmin() {
  return (await getCurrentUser())?.role === "admin";
}

/** Where a user should land after logging in. */
export function homeFor(role: Role) {
  return role === "admin" ? "/admin" : "/account";
}
