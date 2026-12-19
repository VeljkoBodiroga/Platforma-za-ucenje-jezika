
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { languages, lessons, progress } from "@/db/schema";
import { getSessionUser } from "@/lib/session";

// jezik koji je trenutno otvoren; ostali se prikazuju kao "Uskoro"
const DOSTUPAN_JEZIK = "en";

export default async function LekcijePage() {
  const user = await getSessionUser();

  const jezici = await db.select().from(languages);

  const sveLekcije = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      description: lessons.description,
      level: lessons.level,
      languageId: lessons.languageId,
      createdAt: lessons.createdAt,
    })
    .from(lessons)
    .orderBy(asc(lessons.createdAt));

  const zavrsene = user
    ? await db
        .select({ lessonId: progress.lessonId, completed: progress.completed })
        .from(progress)
        .where(eq(progress.userId, user.id))
    : [];

  const jeZavrsena = (lessonId: string) =>
    zavrsene.some((item) => item.lessonId === lessonId && item.completed);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-1 text-3xl font-extrabold text-slate-900">Lekcije</h1>
      <p className="mb-8 text-sm text-slate-500">
        Svaka lekcija ima 5 nivoa. Za sledeći nivo treba 75% tačnih odgovora, a nova
        lekcija se otključava kad završiš prethodnu.
      </p>
      <Link href="/results" className="mb-8 inline-block rounded-2xl border-2 border-red-600 bg-white px-5 py-2 text-sm font-extrabold text-red-600">
      📊 Moji rezultati
      </Link>
      {jezici.map((jezik) => {
        const lekcije = sveLekcije.filter((item) => item.languageId === jezik.id);
        const jezikZakljucan = jezik.code !== DOSTUPAN_JEZIK;

        return (
          <section key={jezik.id} className="mb-10">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
              {jezik.name}
              {jezikZakljucan && (
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">
                  Uskoro
                </span>
              )}
            </h2>

            <ul className="space-y-3">
              {lekcije.map((lekcija, index) => {
                const prethodna = lekcije[index - 1];
                const lekcijaZakljucana =
                  jezikZakljucan || (index > 0 && !jeZavrsena(prethodna.id));
                const zavrsena = jeZavrsena(lekcija.id);

                return (
                  <li
                    key={lekcija.id}
                    className={
                      lekcijaZakljucana
                        ? "rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 opacity-70"
                        : "rounded-2xl border-2 border-red-100 bg-white p-4 shadow-sm"
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        {lekcijaZakljucana ? (
                          <span className="font-bold text-slate-500">{lekcija.title}</span>
                        ) : (
                          <Link
                            href={`/lessons/${lekcija.id}`}
                            className="font-bold text-red-600 hover:text-red-700"
                          >
                            {lekcija.title}
                          </Link>
                        )}
                        <p className="text-sm text-slate-500">{lekcija.level}</p>
                        <p className="mt-1 text-sm text-slate-600">{lekcija.description}</p>
                      </div>

                      <span className="shrink-0 text-2xl" aria-hidden>
                        {zavrsena ? "✅" : lekcijaZakljucana ? "🔒" : "▶️"}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
