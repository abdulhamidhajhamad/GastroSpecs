"use client";

import { type ReactNode, useState } from "react";
import { apiDelete, apiPatch, apiPost, failureMessage } from "../api";
import { Panel } from "./AdminPage";
import { buttonStyles } from "./Field";
import { type FieldDef, RecordForm } from "./RecordForm";

type EditableListProps<T extends { id: string }, K extends string> = {
  title: string;
  items: T[];
  fields: FieldDef<K>[];
  /** POST here to add one. */
  addPath: string;
  /** PATCH / DELETE here for one item. */
  itemPath: (item: T) => string;
  /** How one item reads (the edit and remove buttons are added around it). */
  render: (item: T) => ReactNode;
  /** Used in "Remove …?". */
  describe: (item: T) => string;
  addLabel: string;
  empty: string;
  onChange: () => void;
  /** Grid classes for the items, e.g. two columns of cards. */
  listClassName?: string;
};

/**
 * A panel of records a supplier has (contacts, catalogs): read view by default, add / edit with the same
 * field list in place, remove after a confirm. Each kind only says how to show one record.
 */
export function EditableList<T extends { id: string }, K extends string>({
  title,
  items,
  fields,
  addPath,
  itemPath,
  render,
  describe,
  addLabel,
  empty,
  onChange,
  listClassName = "grid gap-3",
}: EditableListProps<T, K>) {
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const done = (close: () => void) => () => {
    close();
    onChange();
  };

  async function remove(item: T) {
    if (!confirm(`Remove ${describe(item)}?`)) return;
    const result = await apiDelete(itemPath(item));
    if (result.ok) onChange();
    else alert(failureMessage(result));
  }

  return (
    <Panel
      title={`${title} (${items.length})`}
      actions={
        !adding && (
          <button type="button" onClick={() => setAdding(true)} className={buttonStyles.outline}>
            + {addLabel}
          </button>
        )
      }
    >
      <div className="grid gap-5">
        {adding && (
          <div className="border border-ink/15 bg-mist/60 p-4">
            <RecordForm
              fields={fields}
              submitLabel={addLabel}
              onSubmit={(values) => apiPost(addPath, values)}
              onSaved={done(() => setAdding(false))}
              onCancel={() => setAdding(false)}
            />
          </div>
        )}

        {items.length === 0 && !adding && <p className="text-sm text-muted">{empty}</p>}

        {items.length > 0 && (
          <ul className={listClassName}>
            {items.map((item) => (
              <li key={item.id} className="border border-ink/10 bg-paper p-4 transition-colors hover:border-ink/25">
                {editing === item.id ? (
                  <RecordForm
                    fields={fields}
                    initial={item as Partial<Record<K, string | null>>}
                    submitLabel="Save"
                    onSubmit={(values) => apiPatch(itemPath(item), values)}
                    onSaved={done(() => setEditing(null))}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <>
                    {render(item)}
                    <div className="mt-4 flex gap-4 border-t border-ink/5 pt-3">
                      <button type="button" onClick={() => setEditing(item.id)} className={buttonStyles.quiet}>
                        Edit
                      </button>
                      <button type="button" onClick={() => remove(item)} className={buttonStyles.danger}>
                        Remove
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
