/**
 * CATEGORIES — the flyer's categories (menu.ts) plus any the admin adds.
 *
 * Added categories live in MongoDB (`categories` collection) and come after
 * the flyer ones on the page, oldest first. Each gets a URL-safe slug made
 * from its title ("Small Chops" → "small-chops"), used as the section's id
 * and to link dishes to it. A category can only be deleted once it has no
 * dishes, so nothing disappears by accident.
 */
import { ObjectId } from "mongodb";
import { getDb, hasDatabase } from "./db";
import { categories as baseCategories, type Category } from "./menu";

type CategoryDoc = {
  _id: ObjectId;
  slug: string;
  title: string;
  kicker: string; // small script word on each card
  note?: string; // optional line under the heading
  createdAt: Date;
};

export type AdminCategory = Category & { added: boolean };

// Ids already used on the page, so a category can't take them.
const RESERVED = new Set(["hero", "menu", "order", "admin", "login", "signup", "account", "api"]);

export function slugify(title: string) {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

let indexReady: Promise<unknown> | undefined;
async function collection() {
  const col = (await getDb()).collection<CategoryDoc>("categories");
  indexReady ??= col.createIndex({ slug: 1 }, { unique: true }).catch((e) => {
    indexReady = undefined;
    throw e;
  });
  await indexReady;
  return col;
}

async function addedCategories(): Promise<CategoryDoc[]> {
  return (await collection()).find().sort({ createdAt: 1 }).toArray();
}

/** Flyer categories (with their items) then added ones (empty item lists). */
export async function allCategories(): Promise<AdminCategory[]> {
  const base = baseCategories.map((c) => ({ ...c, added: false }));
  if (!hasDatabase()) return base;
  const added = await addedCategories();
  return [
    ...base,
    ...added.map((c) => ({ slug: c.slug, title: c.title, kicker: c.kicker, note: c.note, items: [], added: true })),
  ];
}

export class CategoryError extends Error {}

export async function createCategory(input: { title: string; kicker?: string; note?: string }) {
  const slug = slugify(input.title);
  if (!slug) throw new CategoryError("Use letters or numbers in the name.");
  if (RESERVED.has(slug) || baseCategories.some((c) => c.slug === slug || c.title.toLowerCase() === input.title.toLowerCase())) {
    throw new CategoryError("That category already exists.");
  }
  try {
    await (await collection()).insertOne({
      _id: new ObjectId(),
      slug,
      title: input.title,
      kicker: input.kicker || input.title,
      note: input.note,
      createdAt: new Date(),
    });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) throw new CategoryError("That category already exists.");
    throw err;
  }
  return slug;
}

/** Deletes an added category. Refuses while it still has dishes. */
export async function removeCategory(slug: string) {
  const db = await getDb();
  const count = await db.collection("dishes").countDocuments({ category: slug });
  if (count > 0) throw new CategoryError(`Delete its ${count} dish${count === 1 ? "" : "es"} first.`);
  const res = await (await collection()).deleteOne({ slug });
  return res.deletedCount === 1;
}
