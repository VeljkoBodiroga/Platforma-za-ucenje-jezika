import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#EEF2FF] via-[#F8FAFF] to-[#FFF7ED] px-6 py-16 font-sans">
      <main className="flex w-full max-w-2xl flex-col items-center gap-10 text-center">
        <div className="flex flex-col items-center gap-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white shadow-lg shadow-indigo-600/25">
            Aa
          </div>
          <div className="flex flex-col gap-3">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900">
              Platforma za učenje jezika
            </h1>
            <p className="max-w-md text-lg text-slate-600">
              Uči reči kroz kratke lekcije, kvizove i vežbu izgovora.
            </p>
          </div>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-3">
          <Link href="/lessons" className="flex h-12 w-full items-center justify-center rounded-full bg-indigo-600 px-5 text-base font-semibold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-500">
            Pregled lekcija
          </Link>
          <Link href="/login" className="flex h-12 w-full items-center justify-center rounded-full border border-indigo-200 bg-white px-5 text-base font-semibold text-indigo-700 transition-colors hover:bg-indigo-50">
            Prijava
          </Link>
          <Link href="/register" className="flex h-12 w-full items-center justify-center rounded-full border border-indigo-200 bg-white px-5 text-base font-semibold text-indigo-700 transition-colors hover:bg-indigo-50">
            Registracija
          </Link>
        </div>
      </main>
    </div>
  );
}