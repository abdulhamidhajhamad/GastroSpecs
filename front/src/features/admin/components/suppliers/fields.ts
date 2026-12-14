import type { CatalogFields, ContactFields, SupplierFields } from "../../types";
import type { FieldDef } from "../RecordForm";

export const SUPPLIER_FIELDS: FieldDef<keyof SupplierFields>[] = [
  { name: "name", label: "Company name (English)", required: true },
  { name: "nameLocal", label: "Name in their language" },
  { name: "country", label: "Country" },
  { name: "city", label: "City" },
  { name: "website", label: "Website", type: "url" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "address", label: "Address", wide: true },
  { name: "notes", label: "Our notes (quality, terms, how dealing with them went…)", multiline: true },
];

/** Every field is optional: fill what you know (the API asks for at least a name, WeChat, phone or email). */
export const CONTACT_FIELDS: FieldDef<keyof ContactFields>[] = [
  { name: "name", label: "Name" },
  { name: "role", label: "Position" },
  { name: "wechat", label: "WeChat ID" },
  { name: "wechatName", label: "Saved in our WeChat as" },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "whatsapp", label: "WhatsApp", type: "tel" },
  { name: "email", label: "Email", type: "email", wide: true },
  { name: "notes", label: "Notes", multiline: true },
];

export const CATALOG_FIELDS: FieldDef<keyof CatalogFields>[] = [
  { name: "title", label: "Title, e.g. Catalog 2026", required: true },
  { name: "path", label: "Path on our computer, e.g. D:\\Catalogs\\Firscool 2026.pdf", required: true },
];
