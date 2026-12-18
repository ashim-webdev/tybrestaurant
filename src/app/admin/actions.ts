"use server";
/**
 * ADMIN SERVER ACTIONS — add/delete dishes, add/delete categories, move orders along.
 * Each action checks that the logged-in account has the admin role itself;
 * the page redirect is only for convenience.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { createDish, removeDish } from "@/lib/dishes";
import { hasDatabase } from "@/lib/db";
import { hasCloudinary } from "@/lib/cloudinary";
import { allCategories, CategoryError, createCategory, removeCategory } from "@/lib/categories";
import { setOrderStatus, STATUS_LABEL, type OrderStatus } from "@/lib/orders";
import { categorySchema, dishSchema, fieldErrors, formFields } from "@/lib/validation";

export type DishState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fields?: Partial<Record<"category" | "name" | "price" | "unit" | "description" | "photo", string>>;
};

export async function addDish(_prev: DishState, form: FormData): Promise<DishState> {
  if (!(await isAdmin())) return { error: "Only admins can add dishes. Please log in again." };
  if (!hasDatabase()) return { error: "The database is not connected yet (MONGODB_URI is empty)." };
  if (!hasCloudinary()) return { error: "Photo storage is not set up yet (the CLOUDINARY_ settings are empty)." };

  const parsed = dishSchema.safeParse(
    formFields(form, ["category", "name", "price", "unit", "description", "photo"] as const),
  );
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fields: fieldErrors(parsed.error) };
  const { photo, ...dish } = parsed.data;

  let cats;
  try {
    cats = await allCategories();
  } catch (err) {
    console.error("[admin] could not load categories:", err);
    return { error: "Could not reach the database. Please try again." };
  }
  const category = cats.find((c) => c.slug === dish.category);
  if (!category) return { error: "Please fix the highlighted fields.", fields: { category: "Pick a category." } };

  try {
    await createDish(dish, { data: Buffer.from(await photo.arrayBuffer()), contentType: photo.type });
  } catch (err) {
    console.error("[admin] addDish failed:", err);
    return { error: "Could not save the dish. Check the database and Cloudinary settings, then try again." };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: `"${dish.name}" was added to ${category.title}.` };
}

export async function deleteDish(form: FormData) {
  if (!(await isAdmin())) redirect("/login?next=/admin");
  const id = String(form.get("id") ?? "");
  try {
    await removeDish(id);
  } catch (err) {
    console.error("[admin] deleteDish failed:", err);
  }
  revalidatePath("/");
  revalidatePath("/admin");
}

/* ---------- categories ---------- */

export type CategoryState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fields?: Partial<Record<"title" | "kicker" | "note", string>>;
};

export async function addCategory(_prev: CategoryState, form: FormData): Promise<CategoryState> {
  if (!(await isAdmin())) return { error: "Only admins can add categories. Please log in again." };
  if (!hasDatabase()) return { error: "The database is not connected yet (MONGODB_URI is empty)." };

  const parsed = categorySchema.safeParse(formFields(form, ["title", "kicker", "note"] as const));
  if (!parsed.success) return { error: "Please fix the highlighted fields.", fields: fieldErrors(parsed.error) };

  try {
    await createCategory(parsed.data);
  } catch (err) {
    if (err instanceof CategoryError) return { error: err.message, fields: { title: err.message } };
    console.error("[admin] addCategory failed:", err);
    return { error: "Could not save the category. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: `"${parsed.data.title}" was added. Add a dish to it and it appears on the menu.` };
}

export type DeleteCategoryState = { error?: string };

export async function deleteCategory(_prev: DeleteCategoryState, form: FormData): Promise<DeleteCategoryState> {
  if (!(await isAdmin())) redirect("/login?next=/admin");
  const slug = String(form.get("slug") ?? "");
  try {
    await removeCategory(slug);
  } catch (err) {
    if (err instanceof CategoryError) return { error: err.message };
    console.error("[admin] deleteCategory failed:", err);
    return { error: "Could not delete it. Please try again." };
  }
  revalidatePath("/");
  revalidatePath("/admin");
  return {};
}

/* ---------- orders ---------- */

export async function updateOrderStatus(form: FormData) {
  if (!(await isAdmin())) redirect("/login?next=/admin/orders");
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "") as OrderStatus;
  if (!(status in STATUS_LABEL)) return;
  await setOrderStatus(id, status);
  revalidatePath("/admin/orders");
}
