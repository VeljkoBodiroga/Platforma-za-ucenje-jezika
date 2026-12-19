// ============================================================
// PUTANJA U PROJEKTU: src/components/author/NoviNivoForma.tsx
// ============================================================
"use client";

import { useActionState } from "react";
import { napraviNivo, type StanjeForme } from "@/lib/author-actions";

const pocetnoStanje: StanjeForme = {};

export function NoviNivoForma({ lekcijaId }: { lekcijaId: string }) {
  const [stanje, akcija, ucitava] = useActionState(napraviNivo, pocetnoStanje);

  return (
    <form action={akcija} className="rounded-2xl border-2 border-slate-200 bg-white p-5">
      <input type="hidden" name="lessonId" value={lekcijaId} />

      <label className="block text-xs font-bold uppercase tracking-wide text-slate-500" htmlFor="nivo-title">
        Naziv nivoa
      </label>
      <div className="mt-1 flex flex-col gap-3 sm:flex-row">
        <input
          id="nivo-title"
          name="title"
          required
          maxLength={80}
          placeholder="npr. Nivo 1: Pozdravi"
          className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm outline-none focus:border-red-500"
        />
        <button
          type="submit"
          disabled={ucitava}
          className="shrink-0 rounded-2xl bg-red-600 px-5 py-2 text-sm font-extrabold text-white shadow-[0_4px_0_#991b1b] active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b] disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-[0_4px_0_#cbd5e1]"
        >
          {ucitava ? "Pravim nivo..." : "Napravi nivo"}
        </button>
      </div>

      {stanje.greska && (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          {stanje.greska}
        </p>
      )}
    </form>
  );
}