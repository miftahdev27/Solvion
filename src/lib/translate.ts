import "server-only";
import { db } from "@/db";
import { translationMetadata } from "@/db/schema";
import { isL, type L } from "@/lib/i18n";

export type TranslationReport = { translated: number; failed: number; warnings: string[]; provider: string };

function provider(): "google" | "gemini" | "none" {
  if (process.env.GOOGLE_TRANSLATE_API_KEY) return "google";
  if (process.env.GEMINI_API_KEY) return "gemini";
  return "none";
}

export const translationProvider = provider;

async function googleTranslate(texts: string[]): Promise<string[]> {
  const res = await fetch(
    `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(process.env.GOOGLE_TRANSLATE_API_KEY!)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: texts, source: "bn", target: "en", format: "text" }),
    },
  );
  if (!res.ok) throw new Error(`Google Translate responded ${res.status}`);
  const json = (await res.json()) as { data: { translations: { translatedText: string }[] } };
  return json.data.translations.map((t) => t.translatedText);
}

async function geminiTranslate(texts: string[]): Promise<string[]> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY!)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text:
                  "Translate each Bengali string in the JSON array into natural, professional English suitable for a digital agency website. " +
                  "Keep brand names, URLs and numbers unchanged. Return ONLY a JSON array of strings with exactly the same length and order.\n" +
                  JSON.stringify(texts),
              },
            ],
          },
        ],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini responded ${res.status}`);
  const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
  const arr = JSON.parse(raw) as unknown;
  if (!Array.isArray(arr) || arr.length !== texts.length) throw new Error("Gemini returned an unexpected response");
  return arr.map((s) => String(s));
}

async function translateBatch(texts: string[]): Promise<string[]> {
  const p = provider();
  if (p === "none") throw new Error("No translation provider configured");
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += 40) {
    const chunk = texts.slice(i, i + 40);
    out.push(...(p === "google" ? await googleTranslate(chunk) : await geminiTranslate(chunk)));
  }
  return out;
}

/**
 * Walks any JSON value. For every localized object `{bn,en}`:
 *  - English empty + Bengali present  -> translate (marked auto)
 *  - English auto-generated and Bengali edited since (stale) -> re-translate
 *  - otherwise manual English is never touched.
 * Returns a new value; never loses Bengali text. On failure English stays empty (UI falls back to Bengali).
 */
export async function translateDeep<T>(
  value: T,
  entity: { type: string; id: string | number } | null,
): Promise<{ value: T; report: TranslationReport }> {
  const jobs: { target: L; text: string }[] = [];
  const clone = structuredClone(value);

  const walk = (v: unknown) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (isL(v)) {
      const needs = v.bn.trim() && (!v.en.trim() || (v.auto && v.stale));
      if (needs) jobs.push({ target: v, text: v.bn });
      else if (v.stale) delete v.stale;
      if (!v.en.trim()) delete v.auto;
      return;
    }
    if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(clone);

  const p = provider();
  const report: TranslationReport = { translated: 0, failed: 0, warnings: [], provider: p };
  if (jobs.length === 0) return { value: clone, report };

  try {
    const unique = [...new Set(jobs.map((j) => j.text))];
    const results = await translateBatch(unique);
    const map = new Map(unique.map((t, i) => [t, results[i]]));
    for (const j of jobs) {
      j.target.en = map.get(j.text) ?? "";
      j.target.auto = true;
      delete j.target.stale;
      report.translated++;
    }
  } catch (e) {
    report.failed = jobs.length;
    const msg = e instanceof Error ? e.message : "Translation failed";
    report.warnings.push(
      p === "none"
        ? "Automatic English translation is not configured (set GEMINI_API_KEY or GOOGLE_TRANSLATE_API_KEY). Bengali is used as the temporary English fallback."
        : `Automatic translation failed (${msg}). Bengali is used as the temporary English fallback; your Bengali content was saved.`,
    );
    for (const j of jobs) {
      j.target.stale = undefined;
      delete j.target.stale;
    }
  }

  if (entity) {
    try {
      await db.insert(translationMetadata).values({
        entityType: entity.type,
        entityId: String(entity.id),
        provider: p,
        status: report.failed ? "failed" : "translated",
        fields: jobs.length,
        error: report.warnings.join(" ").slice(0, 500),
      });
    } catch {
      /* metadata is best-effort */
    }
  }
  return { value: clone, report };
}
