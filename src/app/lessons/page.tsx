import Link from "next/link";
import { db } from "@/db";
import { languages, lessons } from "@/db/schema";

// jezik koji je trenutno otvoren; ostali se prikazuju kao "Uskoro"
const DOSTUPAN_JEZIK = "en";

export default async function LekcijePage() {
  const jezici = await db.select().from(languages);

  const sveLekcije = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      description: lessons.description,
      level: lessons.level,
      languageId: lessons.languageId,
    })
    .from(lessons);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Lekcije</h1>

      {jezici.map((j) => {
        const lekcije = sveLekcije.filter((l) => l.languageId === j.id);
        const zakljucan = j.code !== DOSTUPAN_JEZIK;

        return (
          <section key={j.id} className="mb-8">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              {j.name}
              {zakljucan && (
                <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
                  Uskoro
                </span>
              )}
            </h2>

            <ul className="space-y-3">
              {lekcije.map((l) => (
                <li
                  key={l.id}
                  className={
                    zakljucan
                      ? "rounded-xl border border-dashed p-4 opacity-50"
                      : "rounded-xl border p-4"
                  }
                >
                  {zakljucan ? (
                    <span className="font-semibold text-gray-500">{l.title}</span>
                  ) : (
                    <Link
                      href={`/lessons/${l.id}`}
                      className="font-semibold text-indigo-600"
                    >
                      {l.title}
                    </Link>
                  )}
                  <p className="text-sm text-gray-600">{l.level}</p>
                  <p className="text-sm">{l.description}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
