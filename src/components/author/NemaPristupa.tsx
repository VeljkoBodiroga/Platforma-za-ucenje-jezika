// ============================================================
// PUTANJA U PROJEKTU: src/components/author/NemaPristupa.tsx
// ============================================================
import Link from "next/link";

// Prikazuje se kad korisnik nije prijavljen ili nema rolu "author".
export function NemaPristupa() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-5">
        <h1 className="text-xl font-extrabold text-amber-900">Ova stranica je za autore</h1>
        <p className="mt-2 text-sm text-amber-800">
          Prijavi se nalogom kome je u bazi rola <code className="font-mono">author</code>, pa
          probaj ponovo.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-extrabold text-white"
          >
            Prijava
          </Link>
          <Link
            href="/lessons"
            className="rounded-2xl border-2 border-red-600 bg-white px-4 py-2 text-sm font-extrabold text-red-600"
          >
            Lekcije
          </Link>
        </div>
      </div>
    </main>
  );
}