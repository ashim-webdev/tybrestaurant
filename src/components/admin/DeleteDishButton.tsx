"use client";
import { deleteDish } from "@/app/admin/actions";

export default function DeleteDishButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteDish}
      onSubmit={(e) => {
        if (!confirm(`Delete "${name}" from the menu? This can't be undone.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="rounded-full border border-red-300 px-3.5 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-50">
        Delete
      </button>
    </form>
  );
}
