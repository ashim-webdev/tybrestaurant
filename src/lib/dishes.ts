/**
 * DISHES — menu items added through the admin panel, stored in MongoDB.
 *
 * Collection `dishes`: { category, name, price, unit?, description,
 * imageUrl, imagePublicId, createdAt }.
 *
 * Photos are stored on Cloudinary (lib/cloudinary.ts); the dish keeps its URL
 * and public id so deleting a dish also deletes its photo. The admin form
 * shrinks each photo in the browser before upload.
 *
 * getMenu() merges these dishes into the flyer menu from menu.ts plus the
 * categories added in /admin (categories.ts). If the
 * database is not configured or can't be reached, the site still shows the
 * flyer menu.
 */
import { ObjectId } from "mongodb";
import { cardImageUrl, deleteImage, uploadImage } from "./cloudinary";
import { allCategories } from "./categories";
import { getDb, hasDatabase } from "./db";
import { categories as baseCategories, type Category, type Item } from "./menu";

type DishDoc = {
  _id: ObjectId;
  category: string;
  name: string;
  price: number;
  unit?: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  createdAt: Date;
};

export type AdminDish = Item & { id: string; category: string; createdAt: string };

function toAdminDish(d: DishDoc): AdminDish {
  return {
    id: d._id.toString(),
    slug: `added-${d._id.toString()}`,
    category: d.category,
    name: d.name,
    price: d.price,
    unit: d.unit || undefined,
    description: d.description,
    image: cardImageUrl(d.imageUrl),
    createdAt: d.createdAt.toISOString(),
  };
}

async function collections() {
  const db = await getDb();
  return { dishes: db.collection<DishDoc>("dishes") };
}

export async function listDishes(): Promise<AdminDish[]> {
  const { dishes } = await collections();
  const docs = await dishes.find().sort({ createdAt: 1 }).toArray();
  return docs.map(toAdminDish);
}

/**
 * The full menu for the public page: flyer categories then added ones, each
 * with its flyer items first and added dishes after. Categories with no
 * dishes yet are left out.
 */
export async function getMenu(): Promise<Category[]> {
  if (!hasDatabase()) return baseCategories;
  try {
    const [cats, added] = await Promise.all([allCategories(), listDishes()]);
    return cats
      .map(({ added: _added, ...c }) => ({
        ...c,
        items: [...c.items, ...added.filter((d) => d.category === c.slug)],
      }))
      .filter((c) => c.items.length > 0);
  } catch (err) {
    console.error("[menu] could not load dishes from MongoDB, showing the flyer menu only:", err);
    return baseCategories;
  }
}

export type NewDish = { category: string; name: string; price: number; unit?: string; description: string };

export async function createDish(dish: NewDish, photo: { data: Buffer; contentType: string }) {
  const { dishes } = await collections();
  const img = await uploadImage(photo.data, photo.contentType);
  try {
    await dishes.insertOne({
      _id: new ObjectId(),
      ...dish,
      imageUrl: img.url,
      imagePublicId: img.publicId,
      createdAt: new Date(),
    });
  } catch (err) {
    await deleteImage(img.publicId); // don't leave an orphan photo behind
    throw err;
  }
}

export async function removeDish(id: string) {
  if (!ObjectId.isValid(id)) return false;
  const { dishes } = await collections();
  const doc = await dishes.findOneAndDelete({ _id: new ObjectId(id) });
  if (!doc) return false;
  await deleteImage(doc.imagePublicId);
  return true;
}
