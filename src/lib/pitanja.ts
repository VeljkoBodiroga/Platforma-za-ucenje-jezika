// ============================================================
// PUTANJA U PROJEKTU: src/lib/pitanja.ts
// ============================================================
// Tipovi, provera i prevodjenje pitanja za autorovu formu.
// Isti modul koriste i klijent (LevelBuilder) i server (author-actions),
// pa ovde nema nicega sto dira bazu ili sesiju.
//
// Formati su isti kao u seed-nivoi.ts:
//   fill      -> correctAnswer = tacan odgovor, options = 4 ponudjena odgovora, data = {}
//   match     -> correctAnswer = "levo=desno|levo=desno", options = [], data = { pairs }
//   audio     -> correctAnswer = recenica, options = [], data = { sentence, tokens }
//   pronounce -> correctAnswer = recenica, options = [], data = { sentence }

import type { QuestionType } from "@/lib/quiz";

export const BROJ_DOPUNA = 3;
export const BROJ_POVEZIVANJA = 3;
export const BROJ_AUDIO = 2;
export const BROJ_IZGOVORA = 2;
export const BROJ_PITANJA = BROJ_DOPUNA + BROJ_POVEZIVANJA + BROJ_AUDIO + BROJ_IZGOVORA;

export const OPCIJA_PO_DOPUNI = 4;
export const PAROVA_PO_PITANJU = 4;

export const TEKST_POVEZIVANJA = "Povezi reci sa prevodom.";
export const TEKST_AUDIO = "Poslusaj i sastavi recenicu.";
export const TEKST_IZGOVORA = "Izgovori recenicu.";

export type Par = { left: string; right: string };

export type PitanjeForme = {
  text: string;
  answer: string;
  options: string[];
  pairs: Par[];
  sentence: string;
};

export type SvaPitanja = {
  fill: PitanjeForme[];
  match: PitanjeForme[];
  audio: PitanjeForme[];
  pronounce: PitanjeForme[];
};

// Oblik koji ide u tabelu questions (bez lessonId, levelId i position).
export type RedPitanja = {
  type: QuestionType;
  text: string;
  correctAnswer: string;
  options: string[];
  data: Record<string, unknown>;
};

// Oblik reda iz baze, da izBaze() ne zavisi od drizzle tipova.
export type PitanjeIzBaze = {
  type: QuestionType;
  text: string;
  correctAnswer: string;
  options: string[];
  data: Record<string, unknown>;
};

function praznoPitanje(): PitanjeForme {
  return {
    text: "",
    answer: "",
    options: Array.from({ length: OPCIJA_PO_DOPUNI }, () => ""),
    pairs: Array.from({ length: PAROVA_PO_PITANJU }, () => ({ left: "", right: "" })),
    sentence: "",
  };
}

export function prazanNivo(): SvaPitanja {
  return {
    fill: Array.from({ length: BROJ_DOPUNA }, praznoPitanje),
    match: Array.from({ length: BROJ_POVEZIVANJA }, praznoPitanje),
    audio: Array.from({ length: BROJ_AUDIO }, praznoPitanje),
    pronounce: Array.from({ length: BROJ_IZGOVORA }, praznoPitanje),
  };
}

// Nasumicno mesanje reci za audio pitanje (kao u seed-u, da red nije resenje).
export function pomesaj<T>(lista: T[]): T[] {
  const kopija = [...lista];
  for (let i = kopija.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const privremeno = kopija[i];
    kopija[i] = kopija[j];
    kopija[j] = privremeno;
  }
  return kopija;
}

function reci(recenica: string): string[] {
  return recenica.split(/\s+/).filter(Boolean);
}

// Pretvara formu u redove za insert, u istom redosledu kao sto se prikazuju.
export function napraviRedove(sva: SvaPitanja): RedPitanja[] {
  const redovi: RedPitanja[] = [];

  sva.fill.forEach((pitanje) => {
    redovi.push({
      type: "fill",
      text: pitanje.text.trim(),
      correctAnswer: pitanje.answer.trim(),
      options: pitanje.options.map((opcija) => opcija.trim()),
      data: {},
    });
  });

  sva.match.forEach((pitanje) => {
    const parovi = pitanje.pairs.map((par) => ({
      left: par.left.trim(),
      right: par.right.trim(),
    }));
    redovi.push({
      type: "match",
      text: TEKST_POVEZIVANJA,
      correctAnswer: parovi.map((par) => par.left + "=" + par.right).join("|"),
      options: [],
      data: { pairs: parovi },
    });
  });

  sva.audio.forEach((pitanje) => {
    const recenica = pitanje.sentence.trim();
    redovi.push({
      type: "audio",
      text: TEKST_AUDIO,
      correctAnswer: recenica,
      options: [],
      data: { sentence: recenica, tokens: pomesaj(reci(recenica)) },
    });
  });

  sva.pronounce.forEach((pitanje) => {
    const recenica = pitanje.sentence.trim();
    redovi.push({
      type: "pronounce",
      text: TEKST_IZGOVORA,
      correctAnswer: recenica,
      options: [],
      data: { sentence: recenica },
    });
  });

  return redovi;
}

// Vraca spisak gresaka na srpskom. Prazan spisak znaci da je sve u redu.
export function proveri(sva: SvaPitanja): string[] {
  const greske: string[] = [];

  if (sva.fill.length !== BROJ_DOPUNA) {
    greske.push("Treba " + BROJ_DOPUNA + " pitanja za dopunu.");
  }
  if (sva.match.length !== BROJ_POVEZIVANJA) {
    greske.push("Treba " + BROJ_POVEZIVANJA + " pitanja za povezivanje.");
  }
  if (sva.audio.length !== BROJ_AUDIO) {
    greske.push("Treba " + BROJ_AUDIO + " audio pitanja.");
  }
  if (sva.pronounce.length !== BROJ_IZGOVORA) {
    greske.push("Treba " + BROJ_IZGOVORA + " pitanja za izgovor.");
  }

  sva.fill.forEach((pitanje, indeks) => {
    const broj = indeks + 1;
    const opcije = pitanje.options.map((opcija) => opcija.trim());
    const odgovor = pitanje.answer.trim();

    if (!pitanje.text.trim().includes("___")) {
      greske.push("Dopuna " + broj + ": u recenici stavi ___ na mestu reci.");
    }
    if (opcije.some((opcija) => opcija.length === 0)) {
      greske.push("Dopuna " + broj + ": sve cetiri opcije moraju biti popunjene.");
    } else if (new Set(opcije).size !== opcije.length) {
      greske.push("Dopuna " + broj + ": opcije ne smeju da se ponavljaju.");
    }
    if (odgovor.length === 0) {
      greske.push("Dopuna " + broj + ": oznacen tacan odgovor mora biti jedna od opcija.");
    } else if (!opcije.includes(odgovor)) {
      greske.push("Dopuna " + broj + ": oznacen tacan odgovor mora biti jedna od opcija.");
    }
  });

  sva.match.forEach((pitanje, indeks) => {
    const broj = indeks + 1;
    if (pitanje.pairs.length !== PAROVA_PO_PITANJU) {
      greske.push("Povezivanje " + broj + ": treba " + PAROVA_PO_PITANJU + " para.");
      return;
    }
    const levo = pitanje.pairs.map((par) => par.left.trim());
    const desno = pitanje.pairs.map((par) => par.right.trim());
    if (levo.some((rec) => rec.length === 0) || desno.some((rec) => rec.length === 0)) {
      greske.push("Povezivanje " + broj + ": svaki par mora imati obe reci.");
      return;
    }
    if (new Set(levo).size !== levo.length) {
      greske.push("Povezivanje " + broj + ": leve reci ne smeju da se ponavljaju.");
    }
    if (new Set(desno).size !== desno.length) {
      greske.push("Povezivanje " + broj + ": desne reci ne smeju da se ponavljaju.");
    }
  });

  sva.audio.forEach((pitanje, indeks) => {
    if (reci(pitanje.sentence.trim()).length < 2) {
      greske.push("Audio " + (indeks + 1) + ": recenica mora imati bar dve reci.");
    }
  });

  sva.pronounce.forEach((pitanje, indeks) => {
    if (reci(pitanje.sentence.trim()).length === 0) {
      greske.push("Izgovor " + (indeks + 1) + ": upisi recenicu.");
    }
  });

  return Array.from(new Set(greske));
}

// Cita ono sto je klijent poslao kroz skriveno polje "pitanja".
export function izJsona(sirovo: string): SvaPitanja | null {
  if (!sirovo) return null;

  let podaci: unknown;
  try {
    podaci = JSON.parse(sirovo);
  } catch {
    return null;
  }
   if (typeof podaci !== "object" || podaci === null) return null;

  const izvor = podaci as Record<string, unknown>;

  const uzmiListu = (kljuc: string): PitanjeForme[] => {
    const lista = izvor[kljuc];
    if (!Array.isArray(lista)) return [];
    return lista.map((stavka) => {
      const pitanje =
        typeof stavka === "object" && stavka !== null
          ? (stavka as Record<string, unknown>)
          : {};
      const opcije = Array.isArray(pitanje.options) ? pitanje.options : [];
      const parovi = Array.isArray(pitanje.pairs) ? pitanje.pairs : [];
      return {
        text: typeof pitanje.text === "string" ? pitanje.text : "",
        answer: typeof pitanje.answer === "string" ? pitanje.answer : "",
        options: opcije.map((opcija) => String(opcija)),
        pairs: parovi.map((par) => {
          const parObjekat =
            typeof par === "object" && par !== null ? (par as Record<string, unknown>) : {};
          return {
            left: typeof parObjekat.left === "string" ? parObjekat.left : "",
            right: typeof parObjekat.right === "string" ? parObjekat.right : "",
          };
        }),
        sentence: typeof pitanje.sentence === "string" ? pitanje.sentence : "",
      };
    });
  };

  return {
    fill: uzmiListu("fill"),
    match: uzmiListu("match"),
    audio: uzmiListu("audio"),
    pronounce: uzmiListu("pronounce"),
  };
}

// Pretvara redove iz baze u formu, da autor vidi i menja ono sto je vec upisano.
export function izBaze(redovi: PitanjeIzBaze[]): SvaPitanja {
  const sva = prazanNivo();

  const dopune = redovi.filter((red) => red.type === "fill");
  const povezivanja = redovi.filter((red) => red.type === "match");
  const audio = redovi.filter((red) => red.type === "audio");
  const izgovor = redovi.filter((red) => red.type === "pronounce");

  sva.fill = sva.fill.map((prazno, indeks) => {
    const red = dopune[indeks];
    if (!red) return prazno;
    const opcije = [...red.options];
    while (opcije.length < OPCIJA_PO_DOPUNI) opcije.push("");
    return {
      ...prazno,
      text: red.text,
      answer: red.correctAnswer,
      options: opcije.slice(0, OPCIJA_PO_DOPUNI),
    };
  });

  sva.match = sva.match.map((prazno, indeks) => {
    const red = povezivanja[indeks];
    if (!red) return prazno;
    const siroviParovi = red.data.pairs;
    const parovi: Par[] = Array.isArray(siroviParovi)
      ? siroviParovi.map((par) => {
          const parObjekat =
            typeof par === "object" && par !== null ? (par as Record<string, unknown>) : {};
          return {
            left: typeof parObjekat.left === "string" ? parObjekat.left : "",
            right: typeof parObjekat.right === "string" ? parObjekat.right : "",
          };
        })
      : [];
    const dopunjeni = parovi.slice(0, PAROVA_PO_PITANJU);
    while (dopunjeni.length < PAROVA_PO_PITANJU) dopunjeni.push({ left: "", right: "" });
    return { ...prazno, pairs: dopunjeni };
  });

  sva.audio = sva.audio.map((prazno, indeks) => {
    const red = audio[indeks];
    if (!red) return prazno;
    const recenica =
      typeof red.data.sentence === "string" ? red.data.sentence : red.correctAnswer;
    return { ...prazno, sentence: recenica };
  });

  sva.pronounce = sva.pronounce.map((prazno, indeks) => {
    const red = izgovor[indeks];
    if (!red) return prazno;
    const recenica =
      typeof red.data.sentence === "string" ? red.data.sentence : red.correctAnswer;
    return { ...prazno, sentence: recenica };
  });

  return sva;
}