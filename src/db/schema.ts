import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { L } from "@/lib/i18n";

export const contentStatus = pgEnum("content_status", ["draft", "published", "archived"]);
export const mediaKind = pgEnum("project_media_kind", ["gallery", "desktop", "mobile", "video"]);

const ts = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();
const upd = () =>
  timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date());

/** Key/value site settings (general, language, appearance, seo, ...) */
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: upd(),
});

export const projectCategories = pgTable(
  "project_categories",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    name: jsonb("name").$type<L>().notNull(),
    sort: integer("sort").default(0).notNull(),
    createdAt: ts(),
  },
  (t) => [uniqueIndex("project_categories_slug_idx").on(t.slug)],
);

export type ProjectSectionToggles = Record<string, boolean>;

export const projects = pgTable(
  "projects",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    status: contentStatus("status").default("draft").notNull(),
    title: jsonb("title").$type<L>().notNull(),
    shortDescription: jsonb("short_description").$type<L>().notNull(),
    longDescription: jsonb("long_description").$type<L>().notNull(),
    problem: jsonb("problem").$type<L>().notNull(),
    solution: jsonb("solution").$type<L>().notNull(),
    features: jsonb("features").$type<{ title: L; text: L }[]>().default([]).notNull(),
    categoryId: integer("category_id").references(() => projectCategories.id, { onDelete: "set null" }),
    desktopImage: text("desktop_image").default("").notNull(),
    coverImage: text("cover_image").default("").notNull(),
    liveUrl: text("live_url").default("").notNull(),
    liveLabel: jsonb("live_label").$type<L>().notNull(),
    showLiveButton: boolean("show_live_button").default(true).notNull(),
    technologies: jsonb("technologies").$type<string[]>().default([]).notNull(),
    year: integer("year"),
    projectStatus: text("project_status").default("").notNull(),
    seoTitle: jsonb("seo_title").$type<L>().notNull(),
    seoDescription: jsonb("seo_description").$type<L>().notNull(),
    ogImage: text("og_image").default("").notNull(),
    relatedIds: jsonb("related_ids").$type<number[]>().default([]).notNull(),
    sectionToggles: jsonb("section_toggles").$type<ProjectSectionToggles>().default({}).notNull(),
    featured: boolean("featured").default(false).notNull(),
    featuredOrder: integer("featured_order").default(0).notNull(),
    sort: integer("sort").default(0).notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: ts(),
    updatedAt: upd(),
  },
  (t) => [
    uniqueIndex("projects_slug_idx").on(t.slug),
    index("projects_status_sort_idx").on(t.status, t.sort),
    index("projects_featured_idx").on(t.featured, t.featuredOrder),
    index("projects_category_idx").on(t.categoryId),
  ],
);

export const projectMedia = pgTable(
  "project_media",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    kind: mediaKind("kind").notNull(),
    url: text("url").notNull(),
    poster: text("poster").default("").notNull(),
    caption: jsonb("caption").$type<L>().notNull(),
    sort: integer("sort").default(0).notNull(),
    createdAt: ts(),
  },
  (t) => [index("project_media_project_idx").on(t.projectId, t.kind, t.sort)],
);

export const services = pgTable(
  "services",
  {
    id: serial("id").primaryKey(),
    group: jsonb("group_name").$type<L>().notNull(),
    title: jsonb("title").$type<L>().notNull(),
    description: jsonb("description").$type<L>().notNull(),
    details: jsonb("details").$type<L>().notNull(),
    features: jsonb("features").$type<{ text: L }[]>().default([]).notNull(),
    image: text("image").default("").notNull(),
    icon: text("icon").default("").notNull(),
    sort: integer("sort").default(0).notNull(),
    visible: boolean("visible").default(true).notNull(),
    createdAt: ts(),
    updatedAt: upd(),
  },
  (t) => [index("services_visible_sort_idx").on(t.visible, t.sort)],
);

export const faqs = pgTable(
  "faqs",
  {
    id: serial("id").primaryKey(),
    question: jsonb("question").$type<L>().notNull(),
    answer: jsonb("answer").$type<L>().notNull(),
    sort: integer("sort").default(0).notNull(),
    visible: boolean("visible").default(true).notNull(),
    createdAt: ts(),
    updatedAt: upd(),
  },
  (t) => [index("faqs_visible_sort_idx").on(t.visible, t.sort)],
);

export type StoredSection = {
  id: string;
  type: string;
  variant: string;
  visible: boolean;
  data: Record<string, unknown>;
};

export const pages = pgTable(
  "pages",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: jsonb("title").$type<L>().notNull(),
    status: contentStatus("status").default("published").notNull(),
    seoTitle: jsonb("seo_title").$type<L>().notNull(),
    seoDescription: jsonb("seo_description").$type<L>().notNull(),
    ogImage: text("og_image").default("").notNull(),
    /** Unpublished working copy of the section list. Null = no pending draft. */
    draftSections: jsonb("draft_sections").$type<StoredSection[] | null>(),
    draftUpdatedAt: timestamp("draft_updated_at", { withTimezone: true }),
    createdAt: ts(),
    updatedAt: upd(),
  },
  (t) => [uniqueIndex("pages_slug_idx").on(t.slug)],
);

export const pageSections = pgTable(
  "page_sections",
  {
    id: serial("id").primaryKey(),
    pageId: integer("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    uid: text("uid").notNull(),
    type: text("type").notNull(),
    variant: text("variant").default("default").notNull(),
    visible: boolean("visible").default(true).notNull(),
    data: jsonb("data").$type<Record<string, unknown>>().default({}).notNull(),
    sort: integer("sort").default(0).notNull(),
  },
  (t) => [index("page_sections_page_idx").on(t.pageId, t.sort)],
);

export const navigationItems = pgTable(
  "navigation_items",
  {
    id: serial("id").primaryKey(),
    location: text("location").default("header").notNull(),
    label: jsonb("label").$type<L>().notNull(),
    href: text("href").notNull(),
    external: boolean("external").default(false).notNull(),
    sort: integer("sort").default(0).notNull(),
    visible: boolean("visible").default(true).notNull(),
  },
  (t) => [index("navigation_location_idx").on(t.location, t.sort)],
);

export const mediaAssets = pgTable(
  "media_assets",
  {
    id: serial("id").primaryKey(),
    key: text("key").notNull(),
    kind: text("kind").notNull(), // image | video
    mime: text("mime").notNull(),
    size: integer("size").notNull(),
    prefix: text("prefix").notNull(),
    filename: text("filename").notNull(),
    alt: jsonb("alt").$type<L>().notNull(),
    width: integer("width"),
    height: integer("height"),
    createdAt: ts(),
  },
  (t) => [
    uniqueIndex("media_assets_key_idx").on(t.key),
    index("media_assets_kind_prefix_idx").on(t.kind, t.prefix),
  ],
);

export const testimonials = pgTable(
  "testimonials",
  {
    id: serial("id").primaryKey(),
    quote: jsonb("quote").$type<L>().notNull(),
    author: text("author").notNull(),
    role: jsonb("role").$type<L>().notNull(),
    avatar: text("avatar").default("").notNull(),
    sort: integer("sort").default(0).notNull(),
    visible: boolean("visible").default(true).notNull(),
  },
  (t) => [index("testimonials_visible_sort_idx").on(t.visible, t.sort)],
);

export const contentRevisions = pgTable(
  "content_revisions",
  {
    id: serial("id").primaryKey(),
    entityType: text("entity_type").notNull(),
    entityId: integer("entity_id").notNull(),
    label: text("label").default("").notNull(),
    snapshot: jsonb("snapshot").$type<unknown>().notNull(),
    createdAt: ts(),
  },
  (t) => [index("content_revisions_entity_idx").on(t.entityType, t.entityId, t.createdAt)],
);

export const translationMetadata = pgTable(
  "translation_metadata",
  {
    id: serial("id").primaryKey(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    provider: text("provider").notNull(),
    status: text("status").notNull(), // translated | failed | skipped
    fields: integer("fields").default(0).notNull(),
    error: text("error").default("").notNull(),
    createdAt: ts(),
  },
  (t) => [index("translation_metadata_entity_idx").on(t.entityType, t.entityId)],
);

export const loginAttempts = pgTable("login_attempts", {
  ip: text("ip").primaryKey(),
  count: integer("count").default(0).notNull(),
  firstAttemptAt: timestamp("first_attempt_at", { withTimezone: true }).defaultNow().notNull(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});
