"use client";

import { useState } from "react";
import { apiPatch, failureMessage } from "../../api";
import { useApiData } from "../../lib/useApiData";
import type { AdminCategoryNode, CategoryRef } from "../../types";
import { Panel } from "../AdminPage";
import { buttonStyles } from "../Field";

/** What a supplier supplies, as small tags. `limit` shows that many and "+N" for the rest. */
export function CategoryTags({ categories, limit }: { categories: CategoryRef[]; limit?: number }) {
  const shown = limit ? categories.slice(0, limit) : categories;
  const more = categories.length - shown.length;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {shown.map((c) => (
        <li key={c.id} title={c.parentName ? `${c.parentName} › ${c.nameEn}` : c.nameEn} className="bg-mist px-2 py-0.5 text-xs text-ink">
          {c.nameEn}
        </li>
      ))}
      {more > 0 && <li className="px-1 py-0.5 text-xs text-smoke">+{more} more</li>}
    </ul>
  );
}

/** "What they supply": the tags, and a picker of our categories to change them. */
export function SupplyTypes({ supplierId, categories, onChange }: { supplierId: string; categories: CategoryRef[]; onChange: () => void }) {
  const [editing, setEditing] = useState(false);

  return (
    <Panel
      title="What they supply"
      actions={
        !editing && (
          <button type="button" onClick={() => setEditing(true)} className={buttonStyles.outline}>
            Edit
          </button>
        )
      }
    >
      {editing ? (
        <CategoryPicker
          initial={categories.map((c) => c.id)}
          onCancel={() => setEditing(false)}
          onSave={async (categoryIds) => {
            const result = await apiPatch(`/admin/sourcing/suppliers/${supplierId}`, { categoryIds });
            if (!result.ok) return alert(failureMessage(result));
            setEditing(false);
            onChange();
          }}
        />
      ) : categories.length ? (
        <CategoryTags categories={categories} />
      ) : (
        <p className="text-sm text-muted">Nothing yet. Press Edit and tick what they make, so they show up when you search for it.</p>
      )}
    </Panel>
  );
}

/** Our categories grouped by main category, each subcategory a checkbox; a main category ticks all of its own. */
function CategoryPicker({ initial, onSave, onCancel }: { initial: string[]; onSave: (ids: string[]) => Promise<void>; onCancel: () => void }) {
  const { data: tree, error } = useApiData<AdminCategoryNode[]>("/admin/catalog/categories");
  const [picked, setPicked] = useState(() => new Set(initial));
  const [busy, setBusy] = useState(false);

  const toggle = (ids: string[], on: boolean) =>
    setPicked((current) => {
      const next = new Set(current);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });

  if (!tree) return <p className="text-sm text-muted">{error ?? "Loading categories…"}</p>;

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tree.map((main) => {
          const ids = main.children.map((c) => c.id);
          const all = ids.length > 0 && ids.every((id) => picked.has(id));
          return (
            <fieldset key={main.id} className="border border-ink/10 p-3">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={all} onChange={(e) => toggle(ids, e.target.checked)} className="accent-ink" />
                {main.nameEn}
              </label>
              <div className="mt-2 grid gap-1 ps-6">
                {main.children.map((sub) => (
                  <label key={sub.id} className="flex items-center gap-2 text-sm text-smoke hover:text-ink">
                    <input type="checkbox" checked={picked.has(sub.id)} onChange={(e) => toggle([sub.id], e.target.checked)} className="accent-ink" />
                    {sub.nameEn}
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onSave([...picked]);
            setBusy(false);
          }}
          className={buttonStyles.primary}
        >
          {busy ? "Saving…" : `Save (${picked.size})`}
        </button>
        <button type="button" onClick={onCancel} className={buttonStyles.quiet}>
          Cancel
        </button>
      </div>
    </div>
  );
}
