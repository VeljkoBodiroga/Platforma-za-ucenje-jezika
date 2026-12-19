// ============================================================
// PUTANJA U PROJEKTU: src/app/author/lessons/[id]/page.tsx
// ============================================================
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { lessons, levels, questions } from "@/db/schema";
import { getAuthor } from "@/lib/author";
import { NemaPristupa } from "@/components/author/NemaPristupa";
import { NoviNivoForma } from "@/components/author/NoviNivoForma";
import { BROJ_PITANJA } from "@/lib/pitanja";



export default async function AutorLekcijaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const autor = await getAuthor();
  if (!autor) return <NemaPristupa />;

  const [lekcija] = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      description: lessons.description,
      level: lessons.level,
    })
    .from(lessons)
    .where(eq(lessons.id, id));

  if (!lekcija) notFound();

  const nivoi = await db
    .select({ id: levels.id, position: levels.position, title: levels.title })
    .from(levels)
    .where(eq(levels.lessonId, id))
    .orderBy(asc(levels.position));

  const brojevi = await db
    .select({ levelId: questions.levelId, broj: sql<number>`count(*)::int` })
    .from(questions)
    .where(eq(questions.lessonId, id))
    .groupBy(questions.levelId);

  const pitanjaPoNivou = new Map(
    brojevi.map((red) => [red.levelId ?? "", Number(red.broj)]),
  );

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/author" className="text-sm font-semibold text-red-600">
        ← Autor
      </Link>

      <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{lekcija.title}</h1>
      <p className="text-sm text-slate-500">
        {lekcija.level}
        {lekcija.description ? " · " + lekcija.description : ""}
      </p>

      <h2 className="mt-8 mb-3 text-lg font-bold text-slate-800">Nivoi ({nivoi.length})</h2>

      {nivoi.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
          Ova lekcija još nema nivoa. Dodaj prvi nivo ispod.
        </p>
      ) : (
        <ol className="space-y-3">
          {nivoi.map((nivo) => {
            const broj = pitanjaPoNivou.get(nivo.id) ?? 0;
            const popunjen = broj >= BROJ_PITANJA;

            return (
              <li
                key={nivo.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 bg-white p-4"
              >
                <div>
                  <Link
                    href={"/author/lessons/" + lekcija.id + "/levels/" + nivo.id}
                    className="font-bold text-red-600 hover:text-red-700"
                  >
                    {nivo.position}. {nivo.title}
                  </Link>
                  <p className="text-sm text-slate-500">
                    {broj} od {BROJ_PITANJA} pitanja
                  </p>
                </div>
                <span className="text-2xl" aria-hidden>
                  {popunjen ? "✅" : "✏️"}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <h2 className="mt-8 mb-3 text-lg font-bold text-slate-800">Novi nivo</h2>
      <NoviNivoForma lekcijaId={lekcija.id} />

      <p className="mt-8 text-sm text-slate-500">
        <Link href="/lessons" className="font-semibold text-red-600">
          ← Nazad na lekcije za učenike
        </Link>
      </p>
      </main>
  );
}