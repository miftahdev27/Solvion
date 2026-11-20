/** Schema-driven field definitions shared by the CMS forms (client + server safe). */
export type FieldKind =
  | "text"
  | "textarea"
  | "l" // localized single line
  | "lt" // localized textarea
  | "image"
  | "url"
  | "bool"
  | "number"
  | "select"
  | "list"
  | "group";

export type FieldDef = {
  key: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  options?: { value: string; label: string }[];
  fields?: FieldDef[];
  itemLabel?: string;
  max?: number;
};

export const f = {
  text: (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "text", hint }),
  url: (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "url", hint }),
  area: (key: string, label: string): FieldDef => ({ key, label, kind: "textarea" }),
  l: (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "l", hint }),
  lt: (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "lt", hint }),
  image: (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "image", hint }),
  bool: (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "bool", hint }),
  num: (key: string, label: string): FieldDef => ({ key, label, kind: "number" }),
  select: (key: string, label: string, options: { value: string; label: string }[]): FieldDef => ({
    key,
    label,
    kind: "select",
    options,
  }),
  list: (key: string, label: string, fields: FieldDef[], itemLabel = "Item", max?: number): FieldDef => ({
    key,
    label,
    kind: "list",
    fields,
    itemLabel,
    max,
  }),
  group: (key: string, label: string, fields: FieldDef[]): FieldDef => ({ key, label, kind: "group", fields }),
};

export function defaultsFor(fields: FieldDef[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const fd of fields) {
    switch (fd.kind) {
      case "l":
      case "lt":
        out[fd.key] = { bn: "", en: "" };
        break;
      case "bool":
        out[fd.key] = true;
        break;
      case "number":
        out[fd.key] = null;
        break;
      case "list":
        out[fd.key] = [];
        break;
      case "group":
        out[fd.key] = defaultsFor(fd.fields ?? []);
        break;
      default:
        out[fd.key] = "";
    }
  }
  return out;
}
