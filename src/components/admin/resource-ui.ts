import { f, type FieldDef } from "@/lib/fields";
import { loc } from "@/lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type ResourceUi = {
  title: string;
  desc: string;
  noun: string;
  fields: FieldDef[];
  rowTitle: (i: any) => string;
  rowSub?: (i: any) => string;
  hasVisible: boolean;
  defaults?: Record<string, unknown>;
};

export const RESOURCE_UI: Record<string, ResourceUi> = {
  services: {
    title: "Services",
    desc: "Everything shown on the Services page and the homepage overview. Services with the same group name are grouped together.",
    noun: "service",
    hasVisible: true,
    rowTitle: (i) => loc(i.title, "en") || loc(i.title, "bn"),
    rowSub: (i) => loc(i.group, "en"),
    fields: [
      f.l("group", "Group name", "e.g. Design & Build"),
      f.l("title", "Title"),
      f.lt("description", "Short description"),
      f.lt("details", "Detailed content"),
      f.list("features", "Included capabilities", [f.l("text", "Capability")], "Capability"),
      f.image("image", "Image (optional)"),
      f.text("icon", "Icon name (optional)"),
      f.bool("visible", "Visible on the website"),
    ],
  },
  faqs: {
    title: "FAQs",
    desc: "Shown in the FAQ section of the Services page.",
    noun: "FAQ",
    hasVisible: true,
    rowTitle: (i) => loc(i.question, "en") || loc(i.question, "bn"),
    fields: [f.l("question", "Question"), f.lt("answer", "Answer"), f.bool("visible", "Visible on the website")],
  },
  categories: {
    title: "Project Categories",
    desc: "Used for filtering on the Work page. Categories without published projects are hidden from visitors.",
    noun: "category",
    hasVisible: false,
    rowTitle: (i) => loc(i.name, "en") || loc(i.name, "bn"),
    rowSub: (i) => `/${i.slug}`,
    fields: [f.text("slug", "Slug", "lowercase-with-hyphens"), f.l("name", "Name")],
  },
  navigation: {
    title: "Navigation",
    desc: "Header and footer links. Use paths like /work (the language prefix is added automatically) or full https:// URLs.",
    noun: "link",
    hasVisible: true,
    rowTitle: (i) => loc(i.label, "en") || loc(i.label, "bn"),
    rowSub: (i) => `${i.location} · ${i.href}`,
    defaults: { location: "header", href: "/", external: false },
    fields: [
      f.select("location", "Location", [
        { value: "header", label: "Header" },
        { value: "footer", label: "Footer" },
      ]),
      f.l("label", "Label"),
      f.text("href", "Link"),
      f.bool("external", "External link (opens in new tab)"),
      f.bool("visible", "Visible on the website"),
    ],
  },
  testimonials: {
    title: "Testimonials",
    desc: "Only add real client feedback. The testimonials section appears on a page when you add a Testimonials section in the page editor.",
    noun: "testimonial",
    hasVisible: true,
    rowTitle: (i) => i.author,
    rowSub: (i) => loc(i.quote, "en").slice(0, 80),
    fields: [f.lt("quote", "Quote"), f.text("author", "Author"), f.l("role", "Role / company"), f.image("avatar", "Avatar (optional)"), f.bool("visible", "Visible on the website")],
  },
};
