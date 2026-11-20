import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { CONTENT_TAG } from "@/lib/revalidate";
import { SETTINGS_DEFAULTS, type SettingKey } from "@/lib/settings-schema";
import { ensureSeeded } from "@/lib/seed";

export async function getSettingRaw(key: string): Promise<Record<string, unknown> | null> {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
  return row?.value ?? null;
}

function merge<T extends object>(base: T, over: Record<string, unknown> | null): T {
  if (!over) return structuredClone(base);
  const out: Record<string, unknown> = structuredClone(base) as Record<string, unknown>;
  for (const [k, v] of Object.entries(over)) {
    const b = out[k];
    if (b && typeof b === "object" && !Array.isArray(b) && v && typeof v === "object" && !Array.isArray(v) && !("bn" in (b as object))) {
      out[k] = merge(b as object, v as Record<string, unknown>);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

export async function getSettingUncached<K extends SettingKey>(key: K): Promise<(typeof SETTINGS_DEFAULTS)[K]> {
  await ensureSeeded();
  return merge(SETTINGS_DEFAULTS[key], await getSettingRaw(key));
}

const cachedAll = unstable_cache(
  async () => {
    await ensureSeeded();
    const rows = await db.select().from(siteSettings);
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      general: merge(SETTINGS_DEFAULTS.general, map.general ?? null),
      language: merge(SETTINGS_DEFAULTS.language, map.language ?? null),
      appearance: merge(SETTINGS_DEFAULTS.appearance, map.appearance ?? null),
      seo: merge(SETTINGS_DEFAULTS.seo, map.seo ?? null),
    };
  },
  ["site-settings"],
  { tags: [CONTENT_TAG], revalidate: 300 },
);

export type AllSettings = Awaited<ReturnType<typeof cachedAll>>;
export const getSettings = (): Promise<AllSettings> => cachedAll();

export async function getDefaultLang() {
  return (await getSettings()).language.default;
}

export async function saveSetting(key: string, value: Record<string, unknown>) {
  await db
    .insert(siteSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
}

export function whatsappLink(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  if (!digits) return "";
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
