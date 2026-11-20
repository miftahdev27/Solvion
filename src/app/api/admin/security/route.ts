import { db } from "@/db";
import { loginAttempts } from "@/db/schema";
import { getEpoch, setSessionCookie } from "@/lib/auth";
import { guarded, json } from "@/lib/admin-api";
import { saveSetting } from "@/lib/settings";

/** Invalidate every existing admin session (including this one, which is re-issued). Also clears rate-limit locks. */
export async function POST(req: Request) {
  return guarded(req, async () => {
    const epoch = (await getEpoch()) + 1;
    await saveSetting("security", { epoch });
    await db.delete(loginAttempts);
    await setSessionCookie();
    return json({ ok: true });
  });
}
