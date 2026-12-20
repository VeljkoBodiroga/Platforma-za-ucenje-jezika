"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  putanja: string;
  preusmeri: string;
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

function PotvrdaBrisanja({ putanja, preusmeri, tekst, pitanje, veliko = false }: Props) {
  const router = useRouter();
  const [greska, setGreska] = useState("");
  const [otvoreno, setOtvoreno] = useState(false);
  const [brisem, setBrisem] = useState(false);

  const dugme = veliko
    ? "rounded-2xl border-2 border-red-600 bg-white px-5 py-2 text-sm font-extrabold text-red-600 hover:bg-red-100"
    : "rounded-xl border-2 border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-600 hover:border-red-400 hover:bg-red-50";

  async function obrisi() {
    setBrisem(true);
    setGreska("");

    try {
      // DELETE ide na REST rutu, ne na server akciju
      const odgovor = await fetch(putanja, { method: "DELETE" });

      if (!odgovor.ok) {
        const telo = (await odgovor.json().catch(() => null)) as { error?: string } | null;
        setGreska(telo?.error ?? "Brisanje nije uspelo.");
        setBrisem(false);
        return;
      }

      router.push(preusmeri);
      router.refresh();
    } catch {
      setGreska("Brisanje nije uspelo. Proveri vezu pa probaj ponovo.");
      setBrisem(false);
    }
  }

  if (!otvoreno) {
    return (
      <div>
        <button type="button" onClick={() => setOtvoreno(true)} className={dugme}>
          {tekst}
        </button>
        {greska && <Poruka greska={greska} />}
      </div>
    );
  }

  return (
    <div
      className={
        veliko ? "rounded-2xl border-2 border-red-300 bg-white p-4"
          : "rounded-xl border-2 border-red-200 bg-red-50 p-2"
      }
    >
      <p className="text-xs font-semibold text-red-800">{pitanje}</p>

      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={obrisi}
          disabled={brisem}
          className="rounded-xl bg-red-600 px-3 py-1 text-xs font-extrabold text-white shadow-[0_3px_0_#991b1b] active:translate-y-[1px] active:shadow-[0_1px_0_#991b1b] disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
        >
          {brisem ? "Brišem..." : "Da, obriši"}
        </button>
        <button
          type="button"
          onClick={() => setOtvoreno(false)}
          disabled={brisem}
          className="rounded-xl border-2 border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:text-slate-400"
        >
          Otkaži
        </button>
      </div>

      {greska && <Poruka greska={greska} />}
    </div>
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
      putanja={"/api/levels/" + nivoId}
      preusmeri={"/author/lessons/" + lekcijaId}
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
      putanja={"/api/lessons/" + lekcijaId}
      preusmeri="/author"
      tekst="Obriši lekciju"
      pitanje={
        'Obrisati lekciju "' +
        nazivLekcije + '" i sve njene nivoe, pitanja i rezultate? Ovo ne može da se poništi.'
      }
      veliko
    />
  );
}