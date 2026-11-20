import { z } from "zod";
import { done, guarded, json, Lz } from "@/lib/admin-api";
import { getSettingUncached, saveSetting } from "@/lib/settings";
import { SETTINGS_DEFAULTS, type SettingKey } from "@/lib/settings-schema";
import { translateDeep, translationProvider } from "@/lib/translate";

const str = (n = 600) => z.string().max(n);
const SCHEMAS: Record<SettingKey, z.ZodType<Record<string, unknown>>> = {
  general: z.object({
    brandName: str(80).min(1),
    logo: str(),
    favicon: str(),
    tagline: Lz,
    description: Lz,
    email: str(160),
    phone: str(60),
    whatsappNumber: str(30),
    whatsappMessage: Lz,
    address: Lz,
    social: z.object({ facebook: str(), linkedin: str(), instagram: str(), x: str(), youtube: str(), github: str() }),
    copyright: Lz,
    headerCtaLabel: Lz,
    headerCtaHref: str(300),
    floatingWhatsApp: z.boolean(),
  }),
  language: z.object({ default: z.enum(["en", "bn"]) }),
  appearance: z.object({ defaultTheme: z.enum(["light", "dark"]), showThemeToggle: z.boolean() }),
  seo: z.object({ titleTemplate: str(120), defaultDescription: Lz, ogImage: str(), indexSite: z.boolean(), twitterHandle: str(60) }),
};

const isKey = (k: string): k is SettingKey => k in SETTINGS_DEFAULTS;

export async function GET(req: Request, ctx: { params: Promise<{ key: string }> }) {
  return guarded(req, async () => {
    const key = (await ctx.params).key;
    if (!isKey(key)) return json({ error: "Unknown setting" }, 404);
    return json({ value: await getSettingUncached(key), provider: translationProvider() });
  });
}

export async function PUT(req: Request, ctx: { params: Promise<{ key: string }> }) {
  return guarded(req, async () => {
    const key = (await ctx.params).key;
    if (!isKey(key)) return json({ error: "Unknown setting" }, 404);
    const body = SCHEMAS[key].parse(await req.json());
    const { value, report } = await translateDeep(body, { type: `setting:${key}`, id: key });
    await saveSetting(key, value);
    return done({ value }, report);
  });
}
