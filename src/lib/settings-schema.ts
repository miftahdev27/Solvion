import { f, type FieldDef } from "@/lib/fields";
import { l, type L } from "@/lib/i18n";

export type GeneralSettings = {
  brandName: string;
  logo: string;
  favicon: string;
  tagline: L;
  description: L;
  email: string;
  phone: string;
  whatsappNumber: string;
  whatsappMessage: L;
  address: L;
  social: { facebook: string; linkedin: string; instagram: string; x: string; youtube: string; github: string };
  copyright: L;
  headerCtaLabel: L;
  headerCtaHref: string;
  floatingWhatsApp: boolean;
};
export type LanguageSettings = { default: "en" | "bn" };
export type AppearanceSettings = { defaultTheme: "light" | "dark"; showThemeToggle: boolean };
export type SeoSettings = { titleTemplate: string; defaultDescription: L; ogImage: string; indexSite: boolean; twitterHandle: string };
export type HomeShowcaseSettings = Record<string, never>;

export const SETTINGS_DEFAULTS = {
  general: {
    brandName: "SOLVION",
    logo: "",
    favicon: "/favicon.ico",
    tagline: l("আমরা তৈরি করি ডিজিটাল অভিজ্ঞতা, যা ব্যবসাকে এগিয়ে নেয়।", "We build digital experiences that move businesses forward."),
    description: l(
      "সলভিয়ন একটি আধুনিক ডিজিটাল সলিউশন এজেন্সি। আমরা ওয়েবসাইট, ই-কমার্স, অটোমেশন ও কাস্টম অ্যাপ্লিকেশন তৈরি করি।",
      "Solvion is a modern digital solutions agency. We design and build websites, e-commerce, automation and custom applications.",
    ),
    email: "",
    phone: "",
    whatsappNumber: "",
    whatsappMessage: l("হ্যালো সলভিয়ন, আমি একটি প্রজেক্ট নিয়ে আলোচনা করতে চাই।", "Hello Solvion, I'd like to discuss a project."),
    address: l("", ""),
    social: { facebook: "", linkedin: "", instagram: "", x: "", youtube: "", github: "" },
    copyright: l("সর্বস্বত্ব সংরক্ষিত।", "All rights reserved."),
    headerCtaLabel: l("শুরু করুন", "Get Started"),
    headerCtaHref: "/contact",
    floatingWhatsApp: true,
  } satisfies GeneralSettings,
  language: { default: "en" } satisfies LanguageSettings,
  appearance: { defaultTheme: "light", showThemeToggle: true } satisfies AppearanceSettings,
  seo: {
    titleTemplate: "%s — SOLVION",
    defaultDescription: l(
      "সলভিয়ন — ওয়েবসাইট, ই-কমার্স, অটোমেশন ও কাস্টম অ্যাপ্লিকেশনের আধুনিক ডিজিটাল সলিউশন এজেন্সি।",
      "SOLVION — a modern digital solutions agency for websites, e-commerce, automation and custom applications.",
    ),
    ogImage: "",
    indexSite: true,
    twitterHandle: "",
  } satisfies SeoSettings,
};

export type SettingKey = keyof typeof SETTINGS_DEFAULTS;

export const SETTINGS_FORMS: Record<SettingKey, { title: string; description: string; fields: FieldDef[] }> = {
  general: {
    title: "General Settings",
    description: "Brand, contact details, social links, footer and WhatsApp. Everything here appears across the public site.",
    fields: [
      f.text("brandName", "Brand name"),
      f.image("logo", "Logo (optional — wordmark is used when empty)"),
      f.image("favicon", "Favicon"),
      f.l("tagline", "Tagline"),
      f.lt("description", "Short company description (footer)"),
      f.text("email", "Public email", "Leave empty to hide"),
      f.text("phone", "Phone (optional)"),
      f.text("whatsappNumber", "WhatsApp number", "International format, digits only, e.g. 8801XXXXXXXXX. Leave empty to hide WhatsApp buttons."),
      f.lt("whatsappMessage", "Default WhatsApp message"),
      f.l("address", "Address (optional)"),
      f.group("social", "Social links", [
        f.url("facebook", "Facebook URL"),
        f.url("linkedin", "LinkedIn URL"),
        f.url("instagram", "Instagram URL"),
        f.url("x", "X / Twitter URL"),
        f.url("youtube", "YouTube URL"),
        f.url("github", "GitHub URL"),
      ]),
      f.l("copyright", "Copyright text", "The year and brand name are added automatically"),
      f.l("headerCtaLabel", "Header button label"),
      f.text("headerCtaHref", "Header button link"),
      f.bool("floatingWhatsApp", "Show floating WhatsApp button"),
    ],
  },
  language: {
    title: "Language Settings",
    description: "The root URL (/) redirects to the default language.",
    fields: [
      f.select("default", "Default language", [
        { value: "en", label: "English" },
        { value: "bn", label: "বাংলা (Bengali)" },
      ]),
    ],
  },
  appearance: {
    title: "Theme / Appearance",
    description: "Visitors can always switch theme manually; their choice is remembered.",
    fields: [
      f.select("defaultTheme", "Initial theme for first-time visitors", [
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ]),
      f.bool("showThemeToggle", "Show theme toggle in header"),
    ],
  },
  seo: {
    title: "SEO Settings",
    description: "Site-wide defaults. Individual pages and projects can override these.",
    fields: [
      f.text("titleTemplate", "Title template", "Use %s for the page title"),
      f.lt("defaultDescription", "Default meta description"),
      f.image("ogImage", "Default social sharing image"),
      f.text("twitterHandle", "X / Twitter handle (optional)"),
      f.bool("indexSite", "Allow search engines to index the site"),
    ],
  },
};
