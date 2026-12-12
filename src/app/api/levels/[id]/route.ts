// ============================================================
// PUTANJA U PROJEKTU: src/app/api/levels/[id]/route.ts
// ============================================================
import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { levels, questions } from "@/db/schema";
import type { QuestionData, QuestionType, QuizQuestion } from "@/lib/quiz";

// GET /api/levels/[id]
// Vraca nivo i njegova pitanja. Tacni odgovori se salju jer ekran posle svakog
// pitanja prikazuje resenje; konacni procenat se ipak racuna na serveru.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const [level] = await db
    .select({
      id: levels.id,
      position: levels.position,
      title: levels.title,
      lessonId: levels.lessonId,
    })
    .from(levels)
    .where(eq(levels.id, id));

  if (!level) {
    return NextResponse.json({ error: "Nivo ne postoji" }, { status: 404 });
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

  const payload: QuizQuestion[] = rows.map((row) => ({
    id: row.id,
    type: row.type as QuestionType,
    text: row.text,
    correctAnswer: row.correctAnswer,
    options: (row.options ?? []) as string[],
    data: (row.data ?? {}) as QuestionData,
  }));

  return NextResponse.json({ level, questions: payload });
}
