// ============================================================
// PUTANJA U PROJEKTU: src/components/author/ObrisiDugme.tsx
// ============================================================
"use client";

// Dugme za brisanje sa korakom potvrde: prvi klik samo otvori pitanje,
// tek "Da, obriši" salje formu server akciji.

import { useActionState, useState } from "react";
import { obrisiLekciju, obrisiNivo, type StanjeForme } from "@/lib/author-actions";

const pocetnoStanje: StanjeForme = {};

type Akcija = (prethodno: StanjeForme, forma: FormData) => Promise<StanjeForme>;

type Props = {
  akcija: Akcija;
  polja: Record<string, string>;
  tekst: string;
  pitanje: string;
  veliko?: boolean;
};

function Poruka({ greska }: { greska: string }) {
  return (
    <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
      {greska}
    </p>
  );
}

function PotvrdaBrisanja({ akcija, polja, tekst, pitanje, veliko = false }: Props) {
  const [stanje, akcijaForme, ucitava] = useActionState(akcija, pocetnoStanje);
  const [otvoreno, setOtvoreno] = useState(false);

  const dugme = veliko
    ? "rounded-2xl border-2 border-red-600 bg-white px-5 py-2 text-sm font-extrabold text-red-600 hover:bg-red-100"
    : "rounded-xl border-2 border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-600 hover:border-red-400 hover:bg-red-50";

  if (!otvoreno) {
    return (
      <div>
        <button type="button" onClick={() => setOtvoreno(true)} className={dugme}>
          {tekst}
        </button>
        {stanje.greska && <Poruka greska={stanje.greska} />}
      </div>
    );
  }

  return (
    <form
      action={akcijaForme}
      className={
        veliko
          ? "rounded-2xl border-2 border-red-300 bg-white p-4"
          : "rounded-xl border-2 border-red-200 bg-red-50 p-2"
      }
    >
      {Object.entries(polja).map(([ime, vrednost]) => (
        <input key={ime} type="hidden" name={ime} value={vrednost} />
      ))}

      <p className="text-xs font-semibold text-red-800">{pitanje}</p>

      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={ucitava}
          className="rounded-xl bg-red-600 px-3 py-1 text-xs font-extrabold text-white shadow-[0_3px_0_#991b1b] active:translate-y-[1px] active:shadow-[0_1px_0_#991b1b] disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
        >
          {ucitava ? "Brišem..." : "Da, obriši"}
        </button>
        <button
          type="button"
          onClick={() => setOtvoreno(false)}
          disabled={ucitava}
          className="rounded-xl border-2 border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:text-slate-400"
        >
          Otkaži
        </button>
      </div>

      {stanje.greska && <Poruka greska={stanje.greska} />}
    </form>
  );
}

export function ObrisiNivoDugme({
  lekcijaId,
  nivoId,
  nazivNivoa,
}: {
  lekcijaId: string;
  nivoId: string;
  nazivNivoa: string;
}) {
  return (
    <PotvrdaBrisanja
      akcija={obrisiNivo}
      polja={{ lessonId: lekcijaId, levelId: nivoId }}
      tekst="Obriši nivo"
      pitanje={
        'Obrisati nivo "' + nazivNivoa + '"? Brišu se i njegova pitanja i rezultati učenika.'
      }
    />
  );
}

export function ObrisiLekcijuDugme({
  lekcijaId,
  nazivLekcije,
}: {
  lekcijaId: string;
  nazivLekcije: string;
}) {
  return (
    <PotvrdaBrisanja
      akcija={obrisiLekciju}
      polja={{ lessonId: lekcijaId }}
      tekst="Obriši lekciju"
      pitanje={
        'Obrisati lekciju "' +
        nazivLekcije +'" i sve njene nivoe, pitanja i rezultate? Ovo ne može da se poništi.'
      }
      veliko
    />
  );
}