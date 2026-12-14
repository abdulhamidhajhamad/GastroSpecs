"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiPost } from "../../api";
import { useApiData, useDebounced } from "../../lib/useApiData";
import type { AdminCategoryNode, SupplierSummary } from "../../types";
import { AdminPage, LoadState, Panel } from "../AdminPage";
import { buttonStyles, Field, SelectField } from "../Field";
import { RecordForm } from "../RecordForm";
import { SUPPLIER_FIELDS } from "./fields";
import { CategoryTags } from "./SupplyTypes";

/** Suppliers as cards, found by name, by what they supply or by a contact; and the form that adds one. */
export function SuppliersPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [adding, setAdding] = useState(false);
  const query = useDebounced(search.trim());
  const params = new URLSearchParams({ ...(query && { q: query }), ...(category && { category }) }).toString();
  const { data, error } = useApiData<SupplierSummary[]>(`/admin/sourcing/suppliers${params ? `?${params}` : ""}`);
  const { data: tree } = useApiData<AdminCategoryNode[]>("/admin/catalog/categories");

  const create = async (values: Record<string, string>) => {
    const result = await apiPost<{ id: string }>("/admin/sourcing/suppliers", values);
    if (result.ok) router.push(`/admin/dashboard/suppliers/${result.data.id}`);
    return result;
  };

  return (
    <AdminPage
      title="Suppliers"
      description="Companies we buy from, what they supply, their people and our notes. Never shown on the public site."
      wide
      actions={
        !adding && (
          <button type="button" onClick={() => setAdding(true)} className={buttonStyles.primary}>
            + New supplier
          </button>
        )
      }
    >
      <div className="grid gap-6">
        {adding && (
          <Panel title="New supplier">
            <RecordForm fields={SUPPLIER_FIELDS} submitLabel="Add supplier" onSubmit={create} onCancel={() => setAdding(false)} />
            <p className="mt-4 text-sm text-muted">Next, on its page: what they supply, contacts and catalogs.</p>
          </Panel>
        )}

        <div className="grid gap-4 border border-ink/10 bg-mist/60 p-4 sm:grid-cols-[2fr_1fr]">
          <Field
            label="Search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, what they make (e.g. refrigerator), contact or WeChat"
          />
          <SelectField label="Supplies" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {tree?.map((main) => (
              <optgroup key={main.id} label={main.nameEn}>
                <option value={main.slug}>All {main.nameEn.toLowerCase()}</option>
                {main.children.map((sub) => (
                  <option key={sub.id} value={sub.slug}>
                    {sub.nameEn}
                  </option>
                ))}
              </optgroup>
            ))}
          </SelectField>
        </div>

        {!data ? (
          <LoadState error={error} />
        ) : data.length === 0 ? (
          <p className="text-sm text-muted">{query || category ? "No supplier matches." : "No suppliers yet."}</p>
        ) : (
          <>
            <p className="mono-label text-xs text-smoke">
              {data.length} supplier{data.length === 1 ? "" : "s"}
            </p>
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/admin/dashboard/suppliers/${s.id}`}
                    className="flex h-full flex-col gap-4 border border-ink/10 bg-paper p-5 transition-colors hover:border-ink/40"
                  >
                    <div>
                      <p className="font-semibold leading-snug">{s.name}</p>
                      {(s.city || s.country) && <p className="mt-1 text-sm text-smoke">{[s.city, s.country].filter(Boolean).join(", ")}</p>}
                    </div>
                    {s.categories.length ? (
                      <CategoryTags categories={s.categories} limit={6} />
                    ) : (
                      <p className="text-xs text-smoke">What they supply: not set yet</p>
                    )}
                    <p className="mono-label mt-auto border-t border-ink/5 pt-3 text-xs text-smoke">
                      {s.productCount} products · {s.contactCount} contacts
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </AdminPage>
  );
}
