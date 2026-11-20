export const LANGS = ["en", "bn"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (v: unknown): v is Lang => v === "en" || v === "bn";

/** Localized value. `auto` = English was machine generated. `stale` = Bengali edited after auto translation. */
export type L = { bn: string; en: string; auto?: boolean; stale?: boolean };

export const emptyL = (): L => ({ bn: "", en: "" });
export const l = (bn: string, en: string): L => ({ bn, en });

export function isL(v: unknown): v is L {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    typeof (v as L).bn === "string" &&
    typeof (v as L).en === "string"
  );
}

/** Resolve a localized value, falling back to the other language when empty. */
export function loc(v: unknown, lang: Lang): string {
  if (!isL(v)) return typeof v === "string" ? v : "";
  const primary = lang === "en" ? v.en : v.bn;
  const fallback = lang === "en" ? v.bn : v.en;
  return primary?.trim() ? primary : fallback ?? "";
}

export function withLang(path: string, lang: Lang): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return p === "/" ? `/${lang}` : `/${lang}${p}`;
}

export const dict = {
  en: {
    viewProject: "View Project",
    close: "Close",
    allWork: "All",
    noProjects: "Selected work is being curated. Check back soon.",
    previous: "Previous",
    next: "Next",
    related: "Related Projects",
    overview: "Overview",
    problem: "The Challenge",
    solution: "The Solution",
    features: "Features & Functionality",
    gallery: "Project Gallery",
    desktop: "Desktop Screenshots",
    mobile: "Mobile Screenshots",
    videos: "Videos & Demonstrations",
    tech: "Technologies Used",
    year: "Year",
    category: "Category",
    status: "Status",
    notFoundTitle: "This page could not be found.",
    notFoundText: "The page you are looking for may have moved, or never existed.",
    backHome: "Back to Home",
    menu: "Menu",
    theme: "Toggle theme",
    language: "Language",
    services: "Services",
    contact: "Contact",
    placeholder: "Project preview",
    whatsapp: "Chat on WhatsApp",
    faq: "Frequently Asked Questions",
    included: "What's included",
  },
  bn: {
    viewProject: "প্রজেক্ট দেখুন",
    close: "বন্ধ করুন",
    allWork: "সব",
    noProjects: "নির্বাচিত কাজগুলো সাজানো হচ্ছে। শীঘ্রই আবার দেখুন।",
    previous: "আগের",
    next: "পরের",
    related: "সম্পর্কিত প্রজেক্ট",
    overview: "সারসংক্ষেপ",
    problem: "চ্যালেঞ্জ",
    solution: "সমাধান",
    features: "ফিচার ও কার্যকারিতা",
    gallery: "প্রজেক্ট গ্যালারি",
    desktop: "ডেস্কটপ স্ক্রিনশট",
    mobile: "মোবাইল স্ক্রিনশট",
    videos: "ভিডিও ও ডেমো",
    tech: "ব্যবহৃত প্রযুক্তি",
    year: "বছর",
    category: "ক্যাটাগরি",
    status: "অবস্থা",
    notFoundTitle: "পেজটি খুঁজে পাওয়া যায়নি।",
    notFoundText: "আপনি যে পেজটি খুঁজছেন তা সরানো হয়েছে অথবা কখনো ছিল না।",
    backHome: "হোমে ফিরে যান",
    menu: "মেনু",
    theme: "থিম পরিবর্তন",
    language: "ভাষা",
    services: "সার্ভিস",
    contact: "যোগাযোগ",
    placeholder: "প্রজেক্ট প্রিভিউ",
    whatsapp: "হোয়াটসঅ্যাপে কথা বলুন",
    faq: "সচরাচর জিজ্ঞাসা",
    included: "যা অন্তর্ভুক্ত",
  },
} as const;
export type Dict = (typeof dict)["en"];
