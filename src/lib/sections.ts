import { defaultsFor, f, type FieldDef } from "@/lib/fields";

/**
 * Section registry. To add a new reusable section type:
 *  1. add an entry here (fields drive the CMS editor automatically)
 *  2. add a renderer in src/components/site/sections/index.tsx
 */
export type SectionTypeDef = {
  label: string;
  description: string;
  variants: { value: string; label: string }[];
  fields: FieldDef[];
};

const cta = (key: string, label: string): FieldDef => f.group(key, label, [f.l("label", "Label"), f.text("href", "Link", "e.g. /contact, /work, https://… or “whatsapp”")]);

export const SECTION_TYPES: Record<string, SectionTypeDef> = {
  hero: {
    label: "Hero",
    description: "Headline, buttons and the four-project layered showcase.",
    variants: [{ value: "default", label: "Centered" }],
    fields: [
      f.l("badge", "Availability badge"),
      f.l("headline", "Headline"),
      f.lt("sub", "Supporting text"),
      cta("primaryCta", "Primary button"),
      cta("secondaryCta", "Secondary button"),
      f.list(
        "slots",
        "Showcase previews (position 1 = front/centre)",
        [
          f.image("image", "Desktop screenshot", "Leave empty to keep a clean placeholder. If a project is linked and this is empty, the project's desktop image is used."),
          f.text("projectSlug", "Linked project slug (optional)", "Opens that project's popup when clicked"),
          f.l("label", "Browser address label", "Shown in the browser bar, e.g. example.com"),
        ],
        "Preview",
        4,
      ),
    ],
  },
  featuredWork: {
    label: "Featured Work",
    description: "The (max four) featured projects chosen in Work / Projects.",
    variants: [
      { value: "editorial", label: "Editorial grid" },
      { value: "grid", label: "Even grid" },
    ],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.lt("intro", "Intro"), f.l("ctaLabel", "CTA label"), f.text("ctaHref", "CTA link")],
  },
  servicesOverview: {
    label: "Services Overview",
    description: "Grouped overview of visible services.",
    variants: [
      { value: "editorial", label: "Editorial columns" },
      { value: "list", label: "Numbered list" },
    ],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.lt("intro", "Intro"), f.l("ctaLabel", "CTA label"), f.text("ctaHref", "CTA link")],
  },
  aboutPreview: {
    label: "About Introduction",
    description: "Short introduction to the company with key points.",
    variants: [{ value: "default", label: "Default" }],
    fields: [
      f.l("eyebrow", "Eyebrow"),
      f.l("title", "Title"),
      f.lt("body", "Body"),
      f.list("points", "Key points", [f.l("title", "Title"), f.lt("text", "Text")], "Point"),
      f.l("ctaLabel", "CTA label"),
      f.text("ctaHref", "CTA link"),
    ],
  },
  capabilities: {
    label: "Capabilities / Why Solvion",
    description: "Numbered list of principles or capabilities.",
    variants: [
      { value: "grid", label: "Grid" },
      { value: "list", label: "List" },
    ],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.lt("intro", "Intro"), f.list("items", "Items", [f.l("title", "Title"), f.lt("text", "Text")], "Item")],
  },
  cta: {
    label: "Call to Action",
    description: "Large closing call-to-action with two buttons.",
    variants: [
      { value: "dark", label: "Inverted (dark block)" },
      { value: "light", label: "Light" },
    ],
    fields: [f.l("title", "Title"), f.lt("text", "Text"), cta("primary", "Primary button"), cta("secondary", "Secondary button")],
  },
  textImage: {
    label: "Text + Image",
    description: "Text block with an optional image.",
    variants: [
      { value: "image-right", label: "Image right" },
      { value: "image-left", label: "Image left" },
      { value: "text-only", label: "Text only" },
    ],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.lt("body", "Body"), f.image("image", "Image"), f.l("ctaLabel", "CTA label"), f.text("ctaHref", "CTA link")],
  },
  pageHero: {
    label: "Page Hero",
    description: "Large page introduction.",
    variants: [
      { value: "left", label: "Left aligned" },
      { value: "center", label: "Centered" },
    ],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.lt("intro", "Intro")],
  },
  projectGrid: {
    label: "Project Grid",
    description: "All published projects with live category filtering.",
    variants: [{ value: "default", label: "Default" }],
    fields: [f.l("allLabel", "“All” filter label"), f.l("emptyText", "Empty state text")],
  },
  servicesList: {
    label: "Services Grid (detailed)",
    description: "Every visible service with details and included capabilities.",
    variants: [{ value: "default", label: "Default" }],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title")],
  },
  faq: {
    label: "FAQ",
    description: "Accordion of visible FAQs.",
    variants: [{ value: "default", label: "Default" }],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.lt("intro", "Intro")],
  },
  testimonials: {
    label: "Testimonials",
    description: "Visible testimonials (hidden automatically when none exist).",
    variants: [{ value: "default", label: "Default" }],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title")],
  },
  gallery: {
    label: "Custom Gallery",
    description: "A free image gallery.",
    variants: [
      { value: "grid", label: "Grid" },
      { value: "wide", label: "Wide" },
    ],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.list("images", "Images", [f.image("image", "Image"), f.l("alt", "Alt text")], "Image")],
  },
  contactInfo: {
    label: "Contact Information",
    description: "Contact channels from General Settings plus a direct project inquiry.",
    variants: [{ value: "default", label: "Default" }],
    fields: [f.l("eyebrow", "Eyebrow"), f.l("title", "Title"), f.lt("intro", "Intro"), f.l("inquiryTitle", "Inquiry title"), f.lt("inquiryText", "Inquiry text"), f.l("inquiryLabel", "Inquiry button label")],
  },
};

export const sectionTypeList = Object.entries(SECTION_TYPES).map(([type, d]) => ({ type, ...d }));

export function newSectionData(type: string): Record<string, unknown> {
  return defaultsFor(SECTION_TYPES[type]?.fields ?? []);
}

export const PROJECT_SECTION_KEYS: { key: string; label: string }[] = [
  { key: "overview", label: "Project Overview" },
  { key: "problemSolution", label: "Problem & Solution" },
  { key: "features", label: "Features & Functionality" },
  { key: "gallery", label: "Project Gallery" },
  { key: "desktop", label: "Desktop Screenshots" },
  { key: "mobile", label: "Mobile Screenshots" },
  { key: "videos", label: "Videos & Demonstrations" },
  { key: "tech", label: "Technologies Used" },
  { key: "related", label: "Related Projects" },
  { key: "prevNext", label: "Previous / Next navigation" },
  { key: "cta", label: "Final CTA" },
];
