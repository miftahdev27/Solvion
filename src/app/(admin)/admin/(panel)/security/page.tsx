import { SecurityPanel } from "@/components/admin/SecurityPanel";
import { PageTitle } from "@/components/admin/ui";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  const attempts = await db.select().from(loginAttempts);
  return (
    <>
      <PageTitle title="Admin Security" desc="Single-owner, password-only access. The password lives only in the ADMIN_PASSWORD server environment variable." />
      <SecurityPanel
        attempts={attempts.map((a) => ({ ip: a.ip, count: a.count, lockedUntil: a.lockedUntil?.toISOString() ?? null }))}
        checks={{
          password: Boolean(process.env.ADMIN_PASSWORD),
          secret: Boolean(process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16),
          secure: process.env.NODE_ENV === "production",
        }}
      />
    </>
  );
}
