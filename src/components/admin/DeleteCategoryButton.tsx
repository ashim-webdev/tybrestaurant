"use client";
import { useActionState } from "react";
import { deleteCategory, type DeleteCategoryState } from "@/app/admin/actions";

/** Deletes an added category. The server refuses while it still has dishes. */
export default function DeleteCategoryButton({ slug, title }: { slug: string; title: string }) {
  const [state, action, pending] = useActionState<DeleteCategoryState, FormData>(deleteCategory, {});
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Delete the "${title}" category?`)) e.preventDefault();
      }}
      className="flex items-center gap-2"
    >
      <input type="hidden" name="slug" value={slug} />
      {state.error && <span className="text-xs font-semibold text-red-700">{state.error}</span>}
      <button
        disabled={pending}
        className="rounded-full border border-red-300 px-3 py-1 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
      >
        Delete
      </button>
    </form>
  );
}
