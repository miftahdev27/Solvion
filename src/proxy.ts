import { NextResponse, type NextRequest } from "next/server";
import { Pool } from "pg";

/**
 * - Redirects bare routes (/, /work, /about, ...) to the configured default language.
 * - Keeps the admin and API out of search indexes.
 */
const BARE = new Set(["work", "about", "services", "contact"]);

let pool: Pool | null = null;
let cache: { lang: string; at: number } | null = null;

async function defaultLang(): Promise<string> {
  if (cache && Date.now() - cache.at < 3_000) return cache.lang;
  try {
    pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
    const r = await pool.query("select value from site_settings where key = 'language' limit 1");
    const v = r.rows[0]?.value?.default;
    cache = { lang: v === "bn" ? "bn" : "en", at: Date.now() };
  } catch {
    cache = { lang: cache?.lang ?? "en", at: Date.now() - 10_000 };
  }
  return cache.lang;
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1] ?? "";

  if (pathname === "/" || BARE.has(first)) {
    const lang = await defaultLang();
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? `/${lang}` : `/${lang}${pathname}`;
    url.search = search;
    return NextResponse.redirect(url, 307);
  }

  const res = NextResponse.next();
  if (first === "admin" || first === "api") res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/", "/work/:path*", "/about", "/services", "/contact", "/admin/:path*", "/api/:path*"],
};
