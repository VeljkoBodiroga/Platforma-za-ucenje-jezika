// ============================================================
// PUTANJA U PROJEKTU: src/app/api/lessons/[id]/levels/route.ts
// ============================================================
import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { levelResults, levels, lessons } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { PASS_PERCENT } from "@/lib/quiz";

// GET /api/lessons/[id]/levels
// Vraca nivoe lekcije sa najboljim procentom i stanjem zakljucavanja.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const [lesson] = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      description: lessons.description,
    })
    .from(lessons)
    .where(eq(lessons.id, id));

  if (!lesson) {
    return NextResponse.json({ error: "Lekcija ne postoji" }, { status: 404 });
  }

  const lessonLevels = await db
    .select({ id: levels.id, position: levels.position, title: levels.title })
    .from(levels)
    .where(eq(levels.lessonId, id))
    .orderBy(asc(levels.position));

  const user = await getSessionUser();

  const results = user
    ? await db
        .select({ levelId: levelResults.levelId, bestScore: levelResults.bestScore })
        .from(levelResults)
        .where(eq(levelResults.userId, user.id))
    : [];

  const bestByLevel = new Map(results.map((result) => [result.levelId, result.bestScore]));

  // nivo 1 je uvek otvoren; svaki sledeci tek kad je prethodni polozen (75%)
  let previousPassed = true;
  const payload = lessonLevels.map((level) => {
    const bestScore = bestByLevel.get(level.id) ?? 0;
    const passed = bestScore >= PASS_PERCENT;
    const unlocked = previousPassed;
    previousPassed = passed;
    return {
      id: level.id,
      position: level.position,
      title: level.title,
      bestScore,
      passed,
      unlocked,
    };
  });

  return NextResponse.json({
    lesson,
    passPercent: PASS_PERCENT,
    levels: payload,
  });
}
