
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { levels, questions } from "@/db/schema";
import { QuizRunner } from "@/components/QuizRunner";
import type { QuestionData, QuestionType, QuizQuestion } from "@/lib/quiz";

export default async function NivoPage({
  params,
}: {
  params: Promise<{ id: string; levelId: string }>;
}) {
  const { id, levelId } = await params;

  const [level] = await db
    .select({
      id: levels.id,
      position: levels.position,
      title: levels.title,
      lessonId: levels.lessonId,
    })
    .from(levels)
    .where(eq(levels.id, levelId));

  if (!level || level.lessonId !== id) notFound();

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
    .where(eq(questions.levelId, levelId))
    .orderBy(asc(questions.position));

  const pitanja: QuizQuestion[] = rows.map((row) => ({
    id: row.id,
    type: row.type as QuestionType,
    text: row.text,
    correctAnswer: row.correctAnswer,
    options: (row.options ?? []) as string[],
    data: (row.data ?? {}) as QuestionData,
  }));

  if (pitanja.length === 0) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <p className="text-slate-600">Ovaj nivo još nema pitanja.</p>
        <Link href={`/lessons/${id}`} className="mt-4 inline-block font-semibold text-red-600">
          ← Nazad na nivoe
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl p-4">
      <QuizRunner
        lessonId={id}
        levelId={level.id}
        levelPosition={level.position}
        levelTitle={level.title}
        questions={pitanja}
      />
    </main>
  );
}
