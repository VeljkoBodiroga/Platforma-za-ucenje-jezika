// ============================================================
// PUTANJA U PROJEKTU: src/app/author/lessons/new/page.tsx
// ============================================================
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { languages } from "@/db/schema";
import { getAuthor } from "@/lib/author";
import { NemaPristupa } from "@/components/author/NemaPristupa";
import { NovaLekcijaForma } from "@/components/author/NovaLekcijaForma";



export default async function NovaLekcijaPage() {
  const autor = await getAuthor();
  if (!autor) return <NemaPristupa />;

  const jezici = await db
    .select({ id: languages.id, name: languages.name, code: languages.code })
    .from(languages)
    .orderBy(asc(languages.name));

  const podrazumevani = jezici.find((jezik) => jezik.code === "en") ?? jezici[0];

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/author" className="text-sm font-semibold text-red-600">
        ← Autor
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Nova lekcija</h1>
      <p className="mb-6 text-sm text-slate-500">
        Posle kreiranja otvara se prazna stranica te lekcije, gde dodaješ nivoe i pitanja.
      </p>

      {jezici.length === 0 ? (
        <p className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          U bazi nema nijedan jezik. Pokreni <code className="font-mono">npx tsx src/db/seed.ts</code>{" "}
          pa probaj ponovo.
        </p>
      ) : (
        <NovaLekcijaForma jezici={jezici} podrazumevaniJezikId={podrazumevani?.id ?? ""} />
      )}
    </main>
  );
}