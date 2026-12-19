// ============================================================
// PUTANJA U PROJEKTU: src/components/author/LevelBuilder.tsx
// ============================================================
"use client";

import { useActionState, useState } from "react";
import { sacuvajPitanja, type StanjeForme } from "@/lib/author-actions";
import {
  BROJ_AUDIO,
  BROJ_DOPUNA,
  BROJ_IZGOVORA,
  BROJ_PITANJA,
  BROJ_POVEZIVANJA,
  OPCIJA_PO_DOPUNI,
  PAROVA_PO_PITANJU,
  type Par,
  type PitanjeForme,
  type SvaPitanja,
} from "@/lib/pitanja";

const pocetnoStanje: StanjeForme = {};

const polje =
  "w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-sm outline-none focus:border-red-500";
const oznaka = "block text-xs font-bold uppercase tracking-wide text-slate-500";
const kartica = "rounded-2xl border-2 border-slate-200 bg-white p-5";
const brojPitanja = "mb-3 text-sm font-bold text-slate-700";

type Props = {
  lessonId: string;
  levelId: string;
  levelTitle: string;
  levelPosition: number;
  pocetna: SvaPitanja;
  sacuvano: boolean;
};

export function LevelBuilder({
  lessonId,
  levelId,
  levelTitle,
  levelPosition,
  pocetna,
  sacuvano,
}: Props) {
  const [sva, setSva] = useState<SvaPitanja>(pocetna);
  const [stanje, akcija, ucitava] = useActionState(sacuvajPitanja, pocetnoStanje);

  function izmeni(tip: keyof SvaPitanja, indeks: number, izmena: Partial<PitanjeForme>) {
    setSva((prethodno) => ({
      ...prethodno,
      [tip]: prethodno[tip].map((pitanje, i) =>
        i === indeks ? { ...pitanje, ...izmena } : pitanje,
      ),
    }));
  }

  function izmeniOpciju(indeks: number, pozicija: number, vrednost: string) {
    setSva((prethodno) => ({
      ...prethodno,
      fill: prethodno.fill.map((pitanje, i) => {
        if (i !== indeks) return pitanje;
        const options = pitanje.options.map((opcija, j) => (j === pozicija ? vrednost : opcija));
        // ako je menjana opcija bila oznacen tacan odgovor, prati je
        const answer = pitanje.options[pozicija] === pitanje.answer ? vrednost : pitanje.answer;
        return { ...pitanje, options, answer };
      }),
    }));
  }

  function izmeniPar(indeks: number, pozicija: number, strana: keyof Par, vrednost: string) {
    setSva((prethodno) => ({
      ...prethodno,
      match: prethodno.match.map((pitanje, i) => {
        if (i !== indeks) return pitanje;
        const pairs = pitanje.pairs.map((par, j) =>
          j === pozicija ? { ...par, [strana]: vrednost } : par,
        );
        return { ...pitanje, pairs };
      }),
    }));
  }

  return (
    <form action={akcija} className="space-y-8">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="levelId" value={levelId} />
      <input type="hidden" name="pitanja" value={JSON.stringify(sva)} />

      <div className={kartica}>
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Nivo {levelPosition}
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900">{levelTitle}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {BROJ_DOPUNA} dopune, {BROJ_POVEZIVANJA} povezivanja, {BROJ_AUDIO} audio i{" "}
          {BROJ_IZGOVORA} izgovora. Ukupno {BROJ_PITANJA} pitanja, proverava se na serveru.
        </p>
        {sacuvano && (
          <p className="mt-3 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
            Sačuvano. Učenici odmah vide ovaj nivo.
          </p>
        )}
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">1. Dopune ({BROJ_DOPUNA})</h2>
        {sva.fill.map((pitanje, indeks) => (
            <div key={"fill-" + indeks} className={kartica}>
            <p className={brojPitanja}>Dopuna {indeks + 1}</p>

            <label className={oznaka} htmlFor={"fill-text-" + indeks}>
              Recenica (stavi ___ na mesto reci)
            </label>
            <input
              id={"fill-text-" + indeks}
              value={pitanje.text}
              onChange={(event) => izmeni("fill", indeks, { text: event.target.value })}
              placeholder="Good ___ , how are you?"
              className={polje + " mt-1"}
            />

            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">
              Opcije (klikni krug pored tačnog odgovora)
            </p>
            <div className="mt-1 grid gap-2 sm:grid-cols-2">
              {pitanje.options.map((opcija, pozicija) => (
                <div key={"fill-" + indeks + "-opcija-" + pozicija} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={"tacan-" + indeks}
                    checked={opcija.length > 0 && pitanje.answer === opcija}
                    onChange={() => izmeni("fill", indeks, { answer: opcija })}
                    className="h-4 w-4 shrink-0 accent-red-600"
                    aria-label={"Tacan odgovor za dopunu " + (indeks + 1)}
                  />
                  <input
                    value={opcija}
                    onChange={(event) => izmeniOpciju(indeks, pozicija, event.target.value)}
                    placeholder={"Opcija " + (pozicija + 1)}
                    className={polje}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">
          2. Povezivanje ({BROJ_POVEZIVANJA})
        </h2>
        {sva.match.map((pitanje, indeks) => (
          <div key={"match-" + indeks} className={kartica}>
            <p className={brojPitanja}>Povezivanje {indeks + 1}</p>
            <p className="mb-2 text-xs text-slate-500">
              Levo engleska rec, desno prevod. Uvek {PAROVA_PO_PITANJU} para.
            </p>
            <div className="space-y-2">
              {pitanje.pairs.map((par, pozicija) => (
                <div key={"match-" + indeks + "-par-" + pozicija} className="grid gap-2 sm:grid-cols-2">
                  <input
                    value={par.left}
                    onChange={(event) => izmeniPar(indeks, pozicija, "left", event.target.value)}
                    placeholder={"Rec " + (pozicija + 1)}
                    className={polje}
                  />
                  <input
                    value={par.right}
                    onChange={(event) => izmeniPar(indeks, pozicija, "right", event.target.value)}
                    placeholder={"Prevod " + (pozicija + 1)}
                    className={polje}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">3. Audio ({BROJ_AUDIO})</h2>
        {sva.audio.map((pitanje, indeks) => (
          <div key={"audio-" + indeks} className={kartica}>
            <p className={brojPitanja}>Audio {indeks + 1}</p>
            <label className={oznaka} htmlFor={"audio-" + indeks}>
              Recenica koja se pušta
            </label>
            <input
              id={"audio-" + indeks}
              value={pitanje.sentence}
              onChange={(event) => izmeni("audio", indeks, { sentence: event.target.value })}
              placeholder="Good morning"
              className={polje + " mt-1"}
            />
            <p className="mt-2 text-xs text-slate-500">
              Učenik slaže rečenicu od reči; reči se mešaju automatski pri čuvanju.
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">4. Izgovor ({BROJ_IZGOVORA})</h2>
        {sva.pronounce.map((pitanje, indeks) => (
          <div key={"pronounce-" + indeks} className={kartica}>
            <p className={brojPitanja}>Izgovor {indeks + 1}</p>
            <label className={oznaka} htmlFor={"pronounce-" + indeks}>
              Recenica koju učenik izgovara
            </label>
            <input
              id={"pronounce-" + indeks}
              value={pitanje.sentence}
              onChange={(event) => izmeni("pronounce", indeks, { sentence: event.target.value })}
              placeholder="Nice to meet you"
              className={polje + " mt-1"}
            />
          </div>
        ))}
      </section>

      <div className="sticky bottom-0 -mx-1 border-t-2 border-slate-200 bg-white px-1 py-4">
        {stanje.greska && (
          <p className="mb-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
            {stanje.greska}
          </p>
        )}
        <button
          type="submit"
          disabled={ucitava}
          className="w-full rounded-2xl bg-red-600 px-6 py-4 text-lg font-extrabold text-white shadow-[0_4px_0_#991b1b] active:translate-y-[2px] active:shadow-[0_2px_0_#991b1b] disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-[0_4px_0_#cbd5e1]"
        >
          {ucitava ? "Čuvam..." : "Sačuvaj nivo"}
        </button>
        <p className="mt-2 text-center text-xs text-slate-400">
          Ako nešto fali, ništa se ne upisuje i vraća se spisak grešaka.
        </p>
      </div>
    </form>
  );
}