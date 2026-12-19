// ============================================================
// PUTANJA U PROJEKTU: src/app/author/lessons/[id]/levels/[levelId]/page.tsx
// ============================================================
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { levels, questions } from "@/db/schema";
import { getAuthor } from "@/lib/author";
import { izBaze } from "@/lib/pitanja";
import { NemaPristupa } from "@/components/author/NemaPristupa";
import { LevelBuilder } from "@/components/author/LevelBuilder";
import type { QuestionType } from "@/lib/quiz";


export default async function AutorNivoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; levelId: string }>;
  searchParams: Promise<{ sacuvano?: string }>;
}) {
  const { id, levelId } = await params;
  const { sacuvano } = await searchParams;

  const autor = await getAuthor();
  if (!autor) return <NemaPristupa />;

  const [nivo] = await db
    .select({
      id: levels.id,
      position: levels.position,
      title: levels.title,
      lessonId: levels.lessonId,
    })
    .from(levels)
    .where(and(eq(levels.id, levelId), eq(levels.lessonId, id)));

  if (!nivo) notFound();

  const redovi = await db
    .select({
      type: questions.type,
      text: questions.text,
      correctAnswer: questions.correctAnswer,
      options: questions.options,
      data: questions.data,
    })
    .from(questions)
    .where(eq(questions.levelId, levelId))
    .orderBy(asc(questions.position));

  const pocetna = izBaze(
    redovi.map((red) => ({
      type: red.type as QuestionType,
      text: red.text,
      correctAnswer: red.correctAnswer,
      options: (red.options ?? []) as string[],
      data: (red.data ?? {}) as Record<string, unknown>,
    })),
  );

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href={"/author/lessons/" + id} className="text-sm font-semibold text-red-600">
        ← {nivo.title}
      </Link>

      <div className="mt-3">
        <LevelBuilder
          lessonId={id}
          levelId={nivo.id}
          levelTitle={nivo.title}
          levelPosition={nivo.position}
          pocetna={pocetna}
          sacuvano={sacuvano === "1"}
        />
      </div>
    </main>
  );
}