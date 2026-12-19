
import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempts, languages, levelResults, levels, lessons, progress } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { PASS_PERCENT } from "@/lib/quiz";

// Datum kao 19.12.2026. (uvek po vremenu u Beogradu, da se ne pomeri za dan)
function formatDatum(datum: Date) {
  return new Intl.DateTimeFormat("sr-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Belgrade",
  }).format(datum);
}

export default async function RezultatiPage() {
  const user = await getSessionUser();

  // Rezultati imaju smisla samo za prijavljenog korisnika.
  if (!user) {
    redirect("/login");
  }

  // 1) sve lekcije, sa imenom jezika
  const sveLekcije = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      level: lessons.level,
      createdAt: lessons.createdAt,
      jezik: languages.name,
    })
    .from(lessons)
    .innerJoin(languages, eq(lessons.languageId, languages.id))
    .orderBy(asc(lessons.createdAt));

  // 2) svi nivoi svih lekcija
  const sviNivoi = await db
    .select({
      id: levels.id,
      lessonId: levels.lessonId,
      position: levels.position,
      title: levels.title,
    })
    .from(levels)
    .orderBy(asc(levels.lessonId), asc(levels.position));

  // 3) najbolji procenat ovog korisnika po nivou
  const rezultati = await db
    .select({
      levelId: levelResults.levelId,
      bestScore: levelResults.bestScore,
      updatedAt: levelResults.updatedAt,
    })
    .from(levelResults)
    .where(eq(levelResults.userId, user.id));

  // 4) koje lekcije su zavrsene (svi nivoi polozeni)
  const zavrsene = await db
    .select({ lessonId: progress.lessonId, completed: progress.completed })
    .from(progress)
    .where(eq(progress.userId, user.id));

  // 5) istorija pokusaja, najnoviji prvi
  const pokusaji = await db
    .select({
      id: attempts.id,
      lessonId: attempts.lessonId,
      score: attempts.score,
      type: attempts.type,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    .where(eq(attempts.userId, user.id))
    .orderBy(desc(attempts.createdAt))
    .limit(100);

  type RezultatNivoa = { levelId: string; bestScore: number; updatedAt: Date };
  const najbolji = new Map<string, RezultatNivoa>(
    rezultati.map((red) => [red.levelId, red]),
  );

  const stavke = sveLekcije.map((lekcija) => {
    const nivoi = sviNivoi
      .filter((nivo) => nivo.lessonId === lekcija.id)
      .map((nivo) => {
        const rezultat = najbolji.get(nivo.id);
        const bestScore = rezultat?.bestScore ?? 0;
        return {
          id: nivo.id,
          position: nivo.position,
          title: nivo.title,
          bestScore,
          radjen: Boolean(rezultat),
          passed: bestScore >= PASS_PERCENT,
          updatedAt: rezultat?.updatedAt ?? null,
        };
      });

    const ukupnoNivoa = nivoi.length;
    const polozeno = nivoi.filter((nivo) => nivo.passed).length;
    const radjeno = nivoi.filter((nivo) => nivo.radjen).length;
    // prosek ide preko svih nivoa lekcije; neradjen nivo vredi 0%
    const prosek =
      ukupnoNivoa === 0
        ? 0
        : Math.round(nivoi.reduce((zbir, nivo) => zbir + nivo.bestScore, 0) / ukupnoNivoa);

    const pokusajiLekcije = pokusaji.filter((p) => p.lessonId === lekcija.id);

    return {
      ...lekcija,
      nivoi,
      ukupnoNivoa,
      polozeno,
      radjeno,
      prosek,
      pokusaja: pokusajiLekcije.length,
      poslednji: pokusajiLekcije[0]?.createdAt ?? null,
      zavrsena: zavrsene.some((red) => red.lessonId === lekcija.id && red.completed),
    };
  });

  const sviNivoiRavno = stavke.flatMap((lekcija) => lekcija.nivoi);
  const ukupnoNivoa = sviNivoiRavno.length;
  const polozenoNivoa = sviNivoiRavno.filter((nivo) => nivo.passed).length;
  const radjenoNivoa = sviNivoiRavno.filter((nivo) => nivo.radjen).length;
  const prosek =
    radjenoNivoa === 0
      ? 0
      : Math.round(
          sviNivoiRavno
            .filter((nivo) => nivo.radjen)
            .reduce((zbir, nivo) => zbir + nivo.bestScore, 0) / radjenoNivoa,
        );

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/lessons" className="text-sm font-semibold text-red-600">
        ← Sve lekcije
      </Link>

      <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Moji rezultati</h1>
      <p className="mb-6 text-sm text-slate-500">
        {user.name}, ovde vidiš procenat uspešnosti po lekciji i nivou. Za prelaz na
        sledeći nivo treba {PASS_PERCENT}% tačnih odgovora.
      </p>

      <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Prosečan uspeh
          </p>
          <p className="mt-1 text-3xl font-extrabold text-red-600">{prosek}%</p>
          <p className="text-xs text-slate-500">na rađenim nivoima</p>
        </div>

        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Položeni nivoi
          </p>
          <p className="mt-1 text-3xl font-extrabold text-slate-800">
            {polozenoNivoa}
            <span className="text-lg text-slate-400">/{ukupnoNivoa}</span>
          </p>
          <p className="text-xs text-slate-500">potrebno {PASS_PERCENT}%</p>
        </div>

        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Rađeni nivoi
          </p>
          <p className="mt-1 text-3xl font-extrabold text-slate-800">
            {radjenoNivoa}
            <span className="text-lg text-slate-400">/{ukupnoNivoa}</span>
          </p>
          <p className="text-xs text-slate-500">bar jedan pokušaj</p>
        </div>

        <div className="rounded-2xl border-2 border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Pokušaji
          </p>
          <p className="mt-1 text-3xl font-extrabold text-slate-800">{pokusaji.length}</p>
          <p className="text-xs text-slate-500">kvizovi i izgovor</p>
        </div>
      </div>

      {radjenoNivoa === 0 && (
        <p className="mb-8 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Još nemaš nijedan rezultat. Otvori{" "}
          <Link href="/lessons" className="font-semibold underline">
            lekcije
          </Link>{" "}
          i uradi prvi nivo - posle toga se ovde pojavi procenat.
        </p>
      )}

      {stavke.map((lekcija) => (
        <section
          key={lekcija.id}
          className="mb-6 rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {lekcija.jezik} · {lekcija.level}
              </p>
              <Link
                href={`/lessons/${lekcija.id}`}
                className="text-lg font-bold text-slate-800 hover:text-red-600"
              >
                {lekcija.title}
              </Link>
              <p className="text-sm text-slate-500">
                {lekcija.polozeno} od {lekcija.ukupnoNivoa} nivoa položeno
                {lekcija.pokusaja > 0
                  ? ` · ${lekcija.pokusaja} ${lekcija.pokusaja === 1 ? "pokušaj" : "pokušaja"}`
                  : ""}
                {lekcija.poslednji ? ` · poslednji ${formatDatum(lekcija.poslednji)}` : ""}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-2xl font-extrabold text-red-600">{lekcija.prosek}%</p>
              {lekcija.zavrsena && (
                <span className="mt-1 inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-700">
                  Završena
                </span>
              )}
            </div>
          </div>

          {lekcija.radjeno === 0 ? (
            <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">
              Još nisi radila ni jedan nivo ove lekcije.
            </p>
          ) : (
            <ul className="space-y-3">
              {lekcija.nivoi.map((nivo) => (
                <li key={nivo.id} className="rounded-xl border-2 border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-700">
                      Nivo {nivo.position}: {nivo.title}
                    </p>
                    <span
                      className={
                        "shrink-0 text-lg font-extrabold " +
                        (nivo.passed
                          ? "text-green-600"
                          : nivo.radjen
                            ? "text-amber-600"
                            : "text-slate-300")
                      }
                    >
                      {nivo.radjen ? `${nivo.bestScore}%` : "—"}
                    </span>
                  </div>

                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={
                        "h-full rounded-full " +
                        (nivo.passed
                          ? "bg-green-500"
                          : nivo.radjen
                            ? "bg-amber-400"
                            : "bg-slate-300")
                      }
                      style={{ width: `${nivo.bestScore}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {nivo.passed
                        ? "Položeno"
                        : nivo.radjen
                          ? `Nije položeno (potrebno ${PASS_PERCENT}%)`
                          : "Nije rađeno"}
                    </span>
                    <Link
                      href={`/lessons/${lekcija.id}/levels/${nivo.id}`}
                      className="font-semibold text-red-600"
                    >
                      {nivo.radjen ? "Ponovi" : "Počni"}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      {pokusaji.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-bold text-slate-800">Poslednji pokušaji</h2>
          <ul className="space-y-2">
            {pokusaji.slice(0, 10).map((pokusaj) => {
              const lekcija = stavke.find((stavka) => stavka.id === pokusaj.lessonId);
              return (
                <li
                  key={pokusaj.id}
                  className="flex items-center justify-between gap-3 rounded-xl border-2 border-slate-100 bg-white px-4 py-2 text-sm"
                >
                  <span className="text-slate-600">
                    {lekcija?.title ?? "Lekcija"} ·{" "}
                    {pokusaj.type === "quiz" ? "kviz" : "izgovor"}
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="text-xs text-slate-400">
                      {formatDatum(pokusaj.createdAt)}
                    </span>
                    <span
                      className={
                        "font-bold " +
                        (pokusaj.score >= PASS_PERCENT ? "text-green-600" : "text-amber-600")
                      }
                    >
                      {pokusaj.score}%
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
