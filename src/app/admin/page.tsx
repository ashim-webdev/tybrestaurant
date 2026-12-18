/**
 * /admin — add categories and dishes, and remove ones added here.
 * The original flyer categories and items (src/lib/menu.ts) are listed for
 * reference but can't be removed from this page.
 */
import { redirect } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import AddCategoryForm from "@/components/admin/AddCategoryForm";
import AddDishForm from "@/components/admin/AddDishForm";
import DeleteCategoryButton from "@/components/admin/DeleteCategoryButton";
import DeleteDishButton from "@/components/admin/DeleteDishButton";
import { getCurrentUser } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";
import { hasCloudinary } from "@/lib/cloudinary";
import { listDishes, type AdminDish } from "@/lib/dishes";
import { allCategories, type AdminCategory } from "@/lib/categories";
import { categories as baseCategories, currency, formatPrice } from "@/lib/menu";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/account"); // customers can't see the admin

  const connected = hasDatabase();
  const photos = hasCloudinary();
  let added: AdminDish[] = [];
  let categories: AdminCategory[] = baseCategories.map((c) => ({ ...c, added: false }));
  let dbError = false;
  if (connected) {
    try {
      [added, categories] = await Promise.all([listDishes(), allCategories()]);
    } catch (err) {
      console.error("[admin] could not load dishes:", err);
      dbError = true;
    }
  }

  return (
    <>
      <AdminHeader name={user.name} active="menu" />

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-8">
        {(!connected || dbError) && (
          <div role="alert" className="mb-6 rounded-2xl border border-saffron bg-saffron/15 px-5 py-4 text-sm font-medium text-cocoa">
            {!connected ? (
              <>
                <b>The database is not connected.</b> Paste your MongoDB Atlas connection string into{" "}
                <code className="font-bold">MONGODB_URI</code> in <code>.env.local</code>, then restart the server.
              </>
            ) : (
              <>
                <b>Could not reach the database.</b> Check the connection string in <code>.env.local</code> and that Atlas
                Network Access allows this server&apos;s IP address.
              </>
            )}
          </div>
        )}

        {!photos && (
          <div role="alert" className="mb-6 rounded-2xl border border-saffron bg-saffron/15 px-5 py-4 text-sm font-medium text-cocoa">
            <b>Photo storage is not set up.</b> Add <code className="font-bold">CLOUDINARY_CLOUD_NAME</code>,{" "}
            <code className="font-bold">CLOUDINARY_API_KEY</code> and <code className="font-bold">CLOUDINARY_API_SECRET</code>{" "}
            to <code>.env.local</code>, then restart the server.
          </div>
        )}

        <section className="mb-8 rounded-[28px] bg-white p-6 shadow-[0_2px_20px_rgba(74,36,22,0.05)] sm:p-8">
          <h2 className="text-2xl font-black tracking-tight text-cocoa">Add a category</h2>
          <p className="mt-1 text-sm font-medium text-cocoa/70">
            A new section on the menu, such as &quot;Small Chops&quot; or &quot;Pastries&quot;. It shows on the site once it has a dish.
          </p>
          <div className="mt-6">
            <AddCategoryForm disabled={!connected || dbError} />
          </div>
        </section>

        <section className="rounded-[28px] bg-white p-6 shadow-[0_2px_20px_rgba(74,36,22,0.05)] sm:p-8">
          <h1 className="text-2xl font-black tracking-tight text-cocoa">Add a dish</h1>
          <p className="mt-1 text-sm font-medium text-cocoa/70">It appears at the end of its category&apos;s carousel straight away.</p>
          <div className="mt-6">
            <AddDishForm
              categories={categories.map(({ slug, title, kicker }) => ({ slug, title, kicker }))}
              disabled={!connected || dbError || !photos}
            />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-black tracking-tight text-cocoa">Menu by category</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {categories.map((c) => {
              const mine = added.filter((d) => d.category === c.slug);
              return (
                <div key={c.slug} className="rounded-[24px] bg-white p-5 shadow-[0_2px_20px_rgba(74,36,22,0.05)]">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-black text-cocoa">{c.title}</h3>
                    {c.added && (
                      <span className="rounded-full bg-saffron/25 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-cocoa">
                        Added
                      </span>
                    )}
                    <p className="ml-auto text-xs font-bold uppercase tracking-wide text-cocoa/50">
                      {c.items.length + mine.length} dishes
                    </p>
                    {c.added && <DeleteCategoryButton slug={c.slug} title={c.title} />}
                  </div>
                  {c.added && c.items.length + mine.length === 0 && (
                    <p className="mt-3 text-sm font-medium text-cocoa/60">No dishes yet, so it&apos;s hidden on the site. Add one above.</p>
                  )}
                  <ul className="mt-3 divide-y divide-cocoa/10">
                    {mine.map((d) => (
                      <li key={d.id} className="flex items-center gap-3 py-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={d.image} alt="" className="h-11 w-11 rounded-xl bg-lilac object-contain" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-cocoa">{d.name}</p>
                          <p className="text-xs font-semibold text-cocoa/60">
                            {currency}
                            {formatPrice(d.price)}
                            {d.unit ? ` ${d.unit}` : ""} · added {new Date(d.createdAt).toLocaleDateString("en-NG")}
                          </p>
                        </div>
                        <DeleteDishButton id={d.id} name={d.name} />
                      </li>
                    ))}
                    {c.items.map((it) => (
                      <li key={it.slug} className="flex items-center gap-3 py-2.5 opacity-70">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={it.image} alt="" className="h-11 w-11 rounded-xl bg-[#F4F1EC] object-contain" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-cocoa">{it.name}</p>
                          <p className="text-xs font-semibold text-cocoa/60">
                            {currency}
                            {formatPrice(it.price)} · original menu
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
