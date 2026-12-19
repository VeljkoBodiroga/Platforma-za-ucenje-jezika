// ============================================================
// PUTANJA U PROJEKTU: src/app/api/levels/[id]/submit/route.ts
// ============================================================

//istrazi SOLID principe 
// istrazi grupisanje sql zahteva u transakcije 

import { NextResponse } from "next/server";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { attempts, levelResults, levels, progress, questions } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import {
  gradeLevel,
  PASS_PERCENT,
  type AnswerValue,
  type QuestionData,
  type QuestionType,
  type QuizQuestion,
} from "@/lib/quiz";

type Body = {
  answers?: { questionId: string; value: AnswerValue }[];
};

// POST /api/levels/[id]/submit
// Prima sve odgovore, racuna procenat, cuva najbolji i otkljucava sledeci nivo.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Moras biti prijavljen da bi polagao nivo" },
      { status: 401 },
    );
  }

  const [level] = await db
    .select({ id: levels.id, position: levels.position, lessonId: levels.lessonId })
    .from(levels)
    .where(eq(levels.id, id));

  if (!level) {
    return NextResponse.json({ error: "Nivo ne postoji" }, { status: 404 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Neispravan zahtev" }, { status: 400 });
  }

  if (!Array.isArray(body.answers)) {
    return NextResponse.json({ error: "Nedostaju odgovori" }, { status: 400 });
  }

  const rows = await db
    .select({
      id: questions.id,
      type: questions.type,
      text: questions.text,
      correctAnswer: questions.correctAnswer,
      options: questions.options,
      data: questions.data,
    })
    .from(questions)
    .where(eq(questions.levelId, id))
    .orderBy(asc(questions.position));

  const quizQuestions: QuizQuestion[] = rows.map((row) => ({
    id: row.id,
    type: row.type as QuestionType,
    text: row.text,
    correctAnswer: row.correctAnswer,
    options: (row.options ?? []) as string[],
    data: (row.data ?? {}) as QuestionData,
  }));

  if (quizQuestions.length === 0) {
    return NextResponse.json({ error: "Nivo nema pitanja" }, { status: 400 });
  }

  const graded = gradeLevel(quizQuestions, body.answers);
  const passed = graded.score >= PASS_PERCENT;

  // najbolji procenat po nivou - upisuje se samo ako je bolji od postojeceg
  await db
    .insert(levelResults)
    .values({
      userId: user.id,
      levelId: level.id,
      bestScore: graded.score,
    })
    .onConflictDoUpdate({
      target: [levelResults.userId, levelResults.levelId],
      set: {
        bestScore: sql`greatest(${levelResults.bestScore}, ${graded.score})`,
        updatedAt: new Date(),
      },
    });

  // istorija pokusaja (F7)
  await db.insert(attempts).values({
    userId: user.id,
    lessonId: level.lessonId,
    type: "quiz",
    score: graded.score,
  });

  // lekcija je zavrsena kad su svi njeni nivoi položeni
  const lessonLevels = await db
    .select({ id: levels.id })
    .from(levels)
    .where(eq(levels.lessonId, level.lessonId));

  const lessonLevelIds = lessonLevels.map((item) => item.id);

  const passedRows = lessonLevelIds.length
    ? await db
        .select({ levelId: levelResults.levelId })
        .from(levelResults)
        .where(
          and(
            eq(levelResults.userId, user.id),
            inArray(levelResults.levelId, lessonLevelIds),
            sql`${levelResults.bestScore} >= ${PASS_PERCENT}`,
          ),
        )
    : [];

  const lessonCompleted =
    lessonLevelIds.length > 0 && passedRows.length === lessonLevelIds.length;

  await db
    .insert(progress)
    .values({
      userId: user.id,
      lessonId: level.lessonId,
      completed: lessonCompleted,
      bestScore: graded.score,
    })
    .onConflictDoUpdate({
      target: [progress.userId, progress.lessonId],
      set: {
        completed: sql`${progress.completed} or ${lessonCompleted}`,
        bestScore: sql`greatest(${progress.bestScore}, ${graded.score})`,
        updatedAt: new Date(),
      },
    });

  const [nextLevel] = await db
    .select({ id: levels.id, position: levels.position })
    .from(levels)
    .where(and(eq(levels.lessonId, level.lessonId), sql`${levels.position} > ${level.position}`))
    .orderBy(asc(levels.position))
    .limit(1);

  return NextResponse.json({
    score: graded.score,
    correctCount: graded.correctCount,
    total: graded.total,
    passed,
    passPercent: PASS_PERCENT,
    lessonCompleted,
    nextLevelId: passed ? (nextLevel?.id ?? null) : null,
    results: graded.results,
  });
}
