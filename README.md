# SOLVION — Website + custom CMS

Premium bilingual (Bengali / English) agency website with a fully database-driven custom CMS at `/admin`.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion · GSAP ScrollTrigger · PostgreSQL (Neon-compatible) · **Drizzle ORM** · Neon Object Storage (S3 API) · Zod.

> **ORM note.** This build uses **Drizzle ORM** (the ORM provisioned in this workspace) instead of Prisma. The schema in `src/db/schema.ts` covers every requested model (Project, ProjectCategory, ProjectMedia, Service, FAQ, Page, PageSection, SiteSetting, NavigationItem, MediaAsset, Testimonial, ContentRevision, TranslationMetadata, LoginAttempt) with relations, indexes and SQL migrations in `/drizzle`. Everything else (Neon Postgres, Neon Object Storage, Vercel) is as specified.

## 1. Create the Neon database
1. Sign in at <https://console.neon.tech> and create a project (choose **Singapore / aws-ap-southeast-1** if offered).
2. From **Connect**, copy two connection strings:
   - **Pooled** (host contains `-pooler`) → `DATABASE_URL` (runtime)
   - **Direct** (no `-pooler`) → `DIRECT_URL` (migrations)

## 2. Neon Object Storage
1. In the Neon console open your project → **Object Storage** (available in supported regions) and create a bucket, e.g. `solvion-media`.
2. Create a credential with scopes `storage:read` and `storage:write` (or run `neon env pull --file .env.local --service object-storage`).
3. Copy: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`; set `NEON_STORAGE_BUCKET` to the bucket name.
4. The app uses `forcePathStyle: true`, SigV4 and `requestChecksumCalculation: "WHEN_REQUIRED"` (required for presigned PUT URLs on Neon).
5. **CORS (required for browser uploads).** Browsers upload directly to the bucket with presigned URLs, so allow your origins:
   ```bash
   cat > cors.json <<'JSON'
   {"CORSRules":[{"AllowedOrigins":["http://localhost:3000","https://your-domain.com"],
     "AllowedMethods":["GET","PUT","HEAD"],"AllowedHeaders":["*"],"ExposeHeaders":["ETag"],"MaxAgeSeconds":3600}]}
   JSON
   aws s3api put-bucket-cors --bucket solvion-media --cors-configuration file://cors.json --endpoint-url "$AWS_ENDPOINT_URL_S3"
   ```
   `ExposeHeaders: ETag` is needed for multipart (large video) uploads.
6. **Public vs private.** Visitors load media through `/m/<key>`, which redirects to the object (bytes never pass through Vercel):
   - private bucket (default): a short-lived presigned GET URL, cached ~10 minutes;
   - `public_read` bucket: set `NEON_STORAGE_PUBLIC=true` to redirect to `${AWS_ENDPOINT_URL_S3}/<bucket>/<key>`;
   - CDN in front: set `MEDIA_PUBLIC_BASE_URL`.
   Only object keys and metadata are stored in PostgreSQL.

## 3. Environment variables
Copy `.env.example` → `.env.local` (git-ignored) and fill it in. Key variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL`, `DIRECT_URL` | Neon pooled / direct connections |
| `ADMIN_PASSWORD` | Owner password (server only; never sent to the browser) |
| `ADMIN_SESSION_SECRET` | 32+ random chars for signing session cookies |
| `AWS_*`, `NEON_STORAGE_BUCKET` | Neon Object Storage |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for SEO, sitemap, hreflang |
| `GEMINI_API_KEY` **or** `GOOGLE_TRANSLATE_API_KEY` | Automatic Bengali→English translation (Google wins if both set) |

Never prefix secrets with `NEXT_PUBLIC_`.

## 4. Run migrations
```bash
npm install
npx drizzle-kit migrate --config drizzle.config.neon.ts   # applies ./drizzle/*.sql over DIRECT_URL
# (quick local alternative)  npx drizzle-kit push
npm run dev
```
On first request the app seeds editable starter content (pages, services, FAQs, categories, navigation). No fake projects or testimonials are created. After schema edits run `npx drizzle-kit generate --config drizzle.config.neon.ts`.

## 5. Using the CMS
Open `/admin`, sign in with `ADMIN_PASSWORD`.
- **Pages** — section editor (add / edit / duplicate / hide / drag-reorder / layout variants), private draft → **Publish**, preview (EN/BN), revision history & restore.
- **Work / Projects** — full CRUD, duplicate, publish/unpublish, reorder, categories, gallery / mobile / video media, SEO, per-project section toggles. A desktop screenshot is required to publish. **Featured on homepage** picks max four and their order.
- **Homepage hero showcase** — Pages → Home → Hero: four slots (image, optional linked project, address label). Slot 1 ships with a clearly-labelled sample image; slots 2–4 are empty placeholders.
- **Services, FAQs, Categories, Navigation, Testimonials** — bilingual CRUD with ordering and visibility.
- **Media Library** — multi-upload with progress, replace, delete (usage-checked), alt text BN/EN, search & filters, folders `/projects /services /pages /branding /videos`.
- **General / SEO / Language / Appearance / Security** — brand, logo, favicon, WhatsApp, email, socials, footer, default language, default theme, sign out all sessions.

### Translation workflow
Bengali is the source. On save, any empty English field is translated server-side and stored (marked *Auto-translated*). Manually edited English is never overwritten; editing Bengali marks an auto-translated English field as stale and refreshes it on save. “Regenerate” clears English to translate again. If no provider is configured or the call fails, the CMS shows a warning, Bengali is saved and used as the temporary English fallback.

## 6. Test uploads
1. Configure storage + CORS, open **Media Library**.
2. **Image:** upload a PNG/JPG/WebP (≤15 MB) → it appears with size/type; use **Choose** in any image field.
3. **Video:** upload an MP4/WebM. Files >20 MB use multipart in 10 MB parts (limit 500 MB; tune with `MAX_VIDEO_MB`).
4. Add it to a project under *Gallery & media* and open `/en/work/<slug>`.

## 7. Deploy to Vercel
1. Push to GitHub (`.env*` files are git-ignored) and import the repo in Vercel.
2. Add all variables from `.env.example` under **Settings → Environment Variables** (use the pooled URL for `DATABASE_URL`).
3. Run migrations once from your machine against Neon (`drizzle-kit migrate`).
4. Add the production domain to the bucket CORS rules and set `NEXT_PUBLIC_SITE_URL`.
5. Content edits in the CMS call `revalidateTag`/`revalidatePath`, so no redeploy is ever required.

## Security summary
Password from `ADMIN_PASSWORD` (constant-time compare) · HMAC-signed HTTP-only, SameSite=Lax, Secure-in-production cookie · DB-backed login rate limiting (5 failures → 15 min lock) · every admin page and API checks the session server-side · same-origin check on mutations · `X-Robots-Tag: noindex` on `/admin` and `/api` · S3 credentials never leave the server.
