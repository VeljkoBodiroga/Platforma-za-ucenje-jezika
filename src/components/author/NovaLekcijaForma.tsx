// ============================================================
// PUTANJA U PROJEKTU: src/components/author/NovaLekcijaForma.tsx
// ============================================================
"use client";

import { useActionState } from "react";
import { napraviLekciju, type StanjeForme } from "@/lib/author-actions";

const pocetnoStanje: StanjeForme = {};

const polje =
  "mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm outline-none focus:border-red-500";
const oznaka = "block text-xs font-bold uppercase tracking-wide text-slate-500";

type Props = {
  jezici: { id: string; name: string; code: string }[];
  podrazumevaniJezikId: string;
};

export function NovaLekcijaForma({ jezici, podrazumevaniJezikId }: Props) {
  const [stanje, akcija, ucitava] = useActionState(napraviLekciju, pocetnoStanje);

  return (
    <form action={akcija} className="space-y-4 rounded-2xl border-2 border-slate-200 bg-white p-5">
      <div>
        <label className={oznaka} htmlFor="title">
          Naziv lekcije
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={160}
          placeholder="npr. Pozdravi i predstavljanje"
          className={polje}
        />
      </div>

      <div>
        <label className={oznaka} htmlFor="description">
          Opis (nije obavezno)
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="npr. Osnovni pozdravi i kako se predstaviti."
          className={polje}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={oznaka} htmlFor="languageId">
            Jezik
          </label>
          <select id="languageId" name="languageId" defaultValue={podrazumevaniJezikId} className={polje}>
            {jezici.map((jezik) => (
              <option key={jezik.id} value={jezik.id}>
                {jezik.name} ({jezik.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={oznaka} htmlFor="level">
            Tezina
          </label>
          <select id="level" name="level" defaultValue="beginner" className={polje}>
            <option value="beginner">beginner</option>
            <option value="intermediate">intermediate</option>
            <option value="advanced">advanced</option>
          </select>
        </div>
      </div>

      {stanje.greska && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          {stanje.greska}
        </p>
      )}

      <button
        type="submit"
        disabled={ucitava}
        className="w-full rounded-2xl bg-red-600 px-6 py-3 font-extrabold text-white shadow-[0_4px_0_#991b1b] active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b] disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-[0_4px_0_#cbd5e1]"
      >
        {ucitava ? "Pravim lekciju..." : "Napravi lekciju"}
      </button>
    </form>
  );
}