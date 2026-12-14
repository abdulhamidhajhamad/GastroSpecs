"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiDelete, apiPatch, failureMessage } from "../../api";
import { formatMoney } from "../../lib/money";
import { useApiData } from "../../lib/useApiData";
import type { Catalog, Contact, SupplierDetail } from "../../types";
import { AdminPage, LoadState, Panel } from "../AdminPage";
import { CopyButton } from "../CopyButton";
import { EditableList } from "../EditableList";
import { buttonStyles } from "../Field";
import { RecordForm } from "../RecordForm";
import { CATALOG_FIELDS, CONTACT_FIELDS, SUPPLIER_FIELDS } from "./fields";
import { SupplyTypes } from "./SupplyTypes";

const BACK = { href: "/admin/dashboard/suppliers", label: "Suppliers" };
const API = "/admin/sourcing";

/** One supplier: who they are and our notes, what they supply, their people, their catalogs, their products. */
export function SupplierPage({ id }: { id: string }) {
  const router = useRouter();
  const { data: supplier, error, reload } = useApiData<SupplierDetail>(`${API}/suppliers/${id}`);

  if (!supplier) {
    return (
      <AdminPage title="Supplier" back={BACK}>
        <LoadState error={error} />
      </AdminPage>
    );
  }

  async function remove() {
    if (!confirm(`Delete ${supplier!.name}? Its contacts, catalogs and product links go too; the products stay.`)) return;
    const result = await apiDelete(`${API}/suppliers/${id}`);
    if (result.ok) router.push(BACK.href);
    else alert(failureMessage(result));
  }

  return (
    <AdminPage
      title={supplier.name}
      description={supplier.nameLocal ?? undefined}
      back={BACK}
      wide
      actions={
        <button type="button" onClick={remove} className={buttonStyles.danger}>
          Delete supplier
        </button>
      }
    >
      <div className="grid gap-6">
        <Overview supplier={supplier} onChange={reload} />
        <SupplyTypes supplierId={id} categories={supplier.categories} onChange={reload} />

        <EditableList<Contact, keyof Contact>
          title="Contacts"
          items={supplier.contacts}
          fields={CONTACT_FIELDS}
          addPath={`${API}/suppliers/${id}/contacts`}
          itemPath={(c) => `${API}/contacts/${c.id}`}
          render={(c) => <ContactCard contact={c} />}
          describe={contactName}
          addLabel="Add contact"
          empty="No contacts yet. Fill only what you know: a WeChat ID alone is fine."
          onChange={reload}
          listClassName="grid gap-3 md:grid-cols-2"
        />

        <EditableList<Catalog, keyof Catalog>
          title="Catalogs"
          items={supplier.catalogs}
          fields={CATALOG_FIELDS}
          addPath={`${API}/suppliers/${id}/catalogs`}
          itemPath={(c) => `${API}/catalogs/${c.id}`}
          render={(c) => (
            <div className="grid gap-2">
              <p className="font-medium">{c.title}</p>
              <InfoRow label="Path" value={c.path} copy mono />
            </div>
          )}
          describe={(c) => c.title}
          addLabel="Add catalog"
          empty="No catalogs yet. Save where the PDF is on our computer, then copy the path to open it."
          onChange={reload}
        />

        <Products offers={supplier.offers} />
      </div>
    </AdminPage>
  );
}

/** The name to show for a contact: their name, else what we know them by in WeChat. */
const contactName = (c: Contact) => c.name ?? c.wechatName ?? c.wechat ?? c.phone ?? c.email ?? "Contact";

const digits = (phone: string) => phone.replace(/[^\d]/g, "");

/** A label and a value, as a link and / or with a copy button. Rows without a value are not shown. */
function InfoRow({ label, value, href, copy, mono }: { label: string; value: string | null; href?: string; copy?: boolean; mono?: boolean }) {
  if (!value) return null;
  const text = <span className={`break-all ${mono ? "font-mono text-[13px]" : ""}`}>{value}</span>;
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="w-36 shrink-0 text-smoke">{label}</span>
      <span className="flex min-w-0 flex-1 items-start justify-between gap-3">
        {href ? (
          <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="underline-offset-4 hover:underline">
            {text}
          </a>
        ) : (
          text
        )}
        {copy && <CopyButton text={value} />}
      </span>
    </div>
  );
}

function ContactCard({ contact: c }: { contact: Contact }) {
  const name = contactName(c);
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center bg-ink text-sm font-semibold text-paper">
          {name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium">{name}</p>
          <p className="truncate text-sm text-smoke">{c.role ?? "Position not known"}</p>
        </div>
      </div>
      <div className="grid gap-2">
        <InfoRow label="WeChat ID" value={c.wechat} copy mono />
        <InfoRow label="In our WeChat as" value={c.wechatName} copy />
        <InfoRow label="Phone" value={c.phone} href={c.phone ? `tel:${c.phone}` : undefined} copy />
        <InfoRow label="WhatsApp" value={c.whatsapp} href={c.whatsapp ? `https://wa.me/${digits(c.whatsapp)}` : undefined} />
        <InfoRow label="Email" value={c.email} href={c.email ? `mailto:${c.email}` : undefined} copy />
      </div>
      {c.notes && <p className="whitespace-pre-line bg-mist px-3 py-2 text-sm text-smoke">{c.notes}</p>}
    </div>
  );
}

/** Company details and our notes, read first; "Edit details" opens the form in place. */
function Overview({ supplier: s, onChange }: { supplier: SupplierDetail; onChange: () => void }) {
  const [editing, setEditing] = useState(false);
  const place = [s.city, s.country].filter(Boolean).join(", ");

  return (
    <Panel
      title="Details and notes"
      actions={
        !editing && (
          <button type="button" onClick={() => setEditing(true)} className={buttonStyles.outline}>
            Edit details
          </button>
        )
      }
    >
      {editing ? (
        <RecordForm
          fields={SUPPLIER_FIELDS}
          initial={s}
          submitLabel="Save"
          onSubmit={(values) => apiPatch(`${API}/suppliers/${s.id}`, values)}
          onSaved={() => {
            setEditing(false);
            onChange();
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="grid content-start gap-2">
            <InfoRow label="Location" value={place || null} />
            <InfoRow label="Address" value={s.address} copy />
            <InfoRow label="Website" value={s.website} href={s.website ?? undefined} />
            <InfoRow label="Email" value={s.email} href={s.email ? `mailto:${s.email}` : undefined} copy />
            <InfoRow label="Phone" value={s.phone} href={s.phone ? `tel:${s.phone}` : undefined} copy />
            {!place && !s.address && !s.website && !s.email && !s.phone && <p className="text-sm text-muted">No company details yet.</p>}
          </div>
          <Notes>{s.notes}</Notes>
        </div>
      )}
    </Panel>
  );
}

function Notes({ children }: { children: ReactNode }) {
  return (
    <div className="border-s-2 border-ink bg-mist px-4 py-3">
      <p className="mono-label text-xs text-smoke">Our notes</p>
      <p className="mt-2 whitespace-pre-line text-sm">{children || <span className="text-muted">No notes yet.</span>}</p>
    </div>
  );
}

function Products({ offers }: { offers: SupplierDetail["offers"] }) {
  return (
    <Panel title={`Products (${offers.length})`}>
      {offers.length === 0 ? (
        <p className="text-sm text-muted">No products linked yet. Link one from a product&apos;s page.</p>
      ) : (
        <div className="max-h-[32rem] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="mono-label sticky top-0 bg-paper text-start text-xs text-smoke">
              <tr>
                <th className="pb-2 text-start font-normal">Our code</th>
                <th className="pb-2 text-start font-normal">Product</th>
                <th className="pb-2 text-start font-normal">Their model</th>
                <th className="pb-2 text-end font-normal">Our cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {offers.map((offer) => (
                <tr key={offer.id} className="hover:bg-mist/60">
                  <td className="py-2 font-mono">
                    <Link href={`/admin/dashboard/products/${offer.product.id}`} className="underline">
                      {offer.product.code}
                    </Link>
                  </td>
                  <td className="py-2">{offer.product.nameEn}</td>
                  <td className="py-2 font-mono">
                    {offer.supplierModel}
                    {offer.catalogPage && <span className="text-muted"> · p.{offer.catalogPage}</span>}
                  </td>
                  <td className="py-2 text-end">{offer.price ? formatMoney(offer.price) : <span className="text-muted">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
