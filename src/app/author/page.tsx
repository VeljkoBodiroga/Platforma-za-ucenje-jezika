// ============================================================
// PUTANJA U PROJEKTU: src/app/author/page.tsx
// ============================================================
import Link from "next/link";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { languages, lessons, levels, questions } from "@/db/schema";
import { getAuthor } from "@/lib/author";
import { NemaPristupa } from "@/components/author/NemaPristupa";
import { BROJ_PITANJA } from "@/lib/pitanja";



export default async function AutorPage() {
  const autor = await getAuthor();
  if (!autor) return <NemaPristupa />;

  const sveLekcije = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      description: lessons.description,
      level: lessons.level,
      jezik: languages.name,
    })
    .from(lessons)
    .leftJoin(languages, eq(languages.id, lessons.languageId))
    .orderBy(asc(lessons.createdAt));

  const nivoiPoLekciji = await db
    .select({ lessonId: levels.lessonId, broj: sql<number>`count(*)::int` })
    .from(levels)
    .groupBy(levels.lessonId);

  const pitanjaPoLekciji = await db
    .select({ lessonId: questions.lessonId, broj: sql<number>`count(*)::int` })
    .from(questions)
    .groupBy(questions.lessonId);

  const nivoi = new Map(nivoiPoLekciji.map((red) => [red.lessonId, Number(red.broj)]));
  const pitanja = new Map(pitanjaPoLekciji.map((red) => [red.lessonId, Number(red.broj)]));

  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Autor</h1>
          <p className="text-sm text-slate-500">
            Prijavljen kao {autor.name}. Ovde praviš lekcije, nivoe i pitanja.
          </p>
        </div>
        <Link
          href="/author/lessons/new"
          className="rounded-2xl bg-red-600 px-5 py-2 text-sm font-extrabold text-white shadow-[0_4px_0_#991b1b] active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b]"
        >
          Nova lekcija
        </Link>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-bold text-slate-800">Lekcije ({sveLekcije.length})</h2>

      {sveLekcije.length === 0 ? (
        <p className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
          Još nema lekcija. Klikni na &quot;Nova lekcija&quot;.
        </p>
      ) : (
        <ul className="space-y-3">
          {sveLekcije.map((lekcija) => {
            const brojNivoa = nivoi.get(lekcija.id) ?? 0;
            const brojPitanja = pitanja.get(lekcija.id) ?? 0;
            const spremna = brojNivoa > 0 && brojPitanja >= brojNivoa * BROJ_PITANJA;

            return (
              <li key={lekcija.id} className="rounded-2xl border-2 border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={"/author/lessons/" + lekcija.id}
                      className="font-bold text-red-600 hover:text-red-700"
                    >
                      {lekcija.title}
                    </Link>
                    <p className="text-sm text-slate-500">
                      {lekcija.jezik ?? "bez jezika"} · {lekcija.level} · {brojNivoa} nivoa ·{" "}
                      {brojPitanja} pitanja
                    </p>
                    {lekcija.description && (
                      <p className="mt-1 text-sm text-slate-600">{lekcija.description}</p>
                    )}
                  </div><span className="shrink-0 text-2xl" aria-hidden>
                    {spremna ? "✅" : brojNivoa === 0 ? "📄" : "✏️"}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 text-sm text-slate-500">
        <Link href="/lessons" className="font-semibold text-red-600">
          ← Nazad na lekcije za učenike
        </Link>
      </p>
    </main>
  );
}