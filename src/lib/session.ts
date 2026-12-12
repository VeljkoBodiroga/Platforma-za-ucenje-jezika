// ============================================================
// PUTANJA U PROJEKTU: src/lib/session.ts
// ============================================================
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AUTH_COOKIE, verifyAuthToken } from "@/lib/auth";
import { connection } from "next/server";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "learner" | "author";
};

// Vraca prijavljenog korisnika ili null. Ne baca gresku ako cookie nema ili je istekao.
export async function getSessionUser(): Promise<SessionUser | null> {
  await connection();
  
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;

  try {
    const claims: unknown = verifyAuthToken(token);
    const sub =
      typeof claims === "object" && claims !== null && "sub" in claims
        ? String((claims as { sub?: unknown }).sub ?? "")
        : "";
    if (!sub) return null;

    const [u] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, sub));

    return u ?? null;
  } catch {
    return null;
  }
}
