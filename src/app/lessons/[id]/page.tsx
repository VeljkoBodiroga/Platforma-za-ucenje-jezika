
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { levelResults, levels, lessons } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { PASS_PERCENT } from "@/lib/quiz";

export default async function NivoiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [lesson] = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      description: lessons.description,
    })
    .from(lessons)
    .where(eq(lessons.id, id));

  if (!lesson) notFound();

  const nivoi = await db
    .select({ id: levels.id, position: levels.position, title: levels.title })
    .from(levels)
    .where(eq(levels.lessonId, id))
    .orderBy(asc(levels.position));

  const user = await getSessionUser();
  const rezultati = user
    ? await db
        .select({ levelId: levelResults.levelId, bestScore: levelResults.bestScore })
        .from(levelResults)
        .where(eq(levelResults.userId, user.id))
    : [];

  const najbolji = new Map(rezultati.map((item) => [item.levelId, item.bestScore]));

  let prethodniPolozen = true;
  const stavke = nivoi.map((nivo) => {
    const bestScore = najbolji.get(nivo.id) ?? 0;
    const passed = bestScore >= PASS_PERCENT;
    const unlocked = prethodniPolozen;
    prethodniPolozen = passed;
    return { ...nivo, bestScore, passed, unlocked };
  });

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/lessons" className="text-sm font-semibold text-red-600">
        ← Sve lekcije
      </Link>

      <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{lesson.title}</h1>
      <p className="mb-8 text-sm text-slate-500">{lesson.description}</p>

      {!user && (
        <p className="mb-6 rounded-xl border-2 border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Nisi prijavljena. Možeš da vežbaš, ali procenat se neće sačuvati.{" "}
          <Link href="/login" className="font-semibold underline">
            Prijavi se
          </Link>
        </p>
      )}

      <ol className="relative ml-6 border-l-4 border-dashed border-red-200">
        {stavke.map((nivo) => (
          <li key={nivo.id} className="relative mb-8 pl-10">
            <span
              className={
                "absolute -left-[34px] flex h-14 w-14 items-center justify-center rounded-full border-4 text-lg font-extrabold " +
                (nivo.passed
                  ? "border-red-600 bg-red-600 text-white"
                  : nivo.unlocked
                    ? "border-red-600 bg-white text-red-600"
                    : "border-slate-300 bg-slate-100 text-slate-400")
              }
            >
              {nivo.passed ? "★" : nivo.position}
            </span>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p
                  className={
                    nivo.unlocked ? "font-bold text-slate-800" : "font-bold text-slate-400"
                  }
                >
                  {nivo.title}
                </p>
                <p className="text-sm text-slate-500">
                  {nivo.bestScore > 0
                    ? `Najbolji rezultat: ${nivo.bestScore}%${nivo.passed ? "" : ` (potrebno ${PASS_PERCENT}%)`}`
                    : "Još nije rađen"}
                </p>
              </div>

              {nivo.unlocked ? (
                <Link
                  href={`/lessons/${lesson.id}/levels/${nivo.id}`}
                  className="rounded-2xl bg-red-600 px-5 py-2 text-sm font-extrabold text-white shadow-[0_4px_0_#991b1b] active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b]"
                >
                  {nivo.bestScore > 0 ? "Ponovi" : "Počni"}
                </Link>
              ) : (
                <span className="text-2xl" aria-hidden>
                  🔒
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
