// ============================================================
// PUTANJA U PROJEKTU: src/db/seed-nivoi.ts
// Pokretanje: npx tsx src/db/seed-nivoi.ts
// Svaka lekcija ima svoj sadrzaj, po 2 nivoa i 6 pitanja.
// ============================================================
import { eq } from "drizzle-orm";
import { db } from "./index";
import { lessons, levels, questions } from "./schema";

type Fill = { text: string; answer: string; options: string[] };
type Match = { pairs: { left: string; right: string }[] };
type Audio = { sentence: string; tokens: string[] };
type Pronounce = { sentence: string };

type LevelDef = {
  title: string;
  fill: Fill[];
  match: Match[];
  audio: Audio[];
  pronounce: Pronounce[];
};

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const SADRZAJ: Record<string, LevelDef[]> = {
  "Pozdravi i predstavljanje": [
    {
      title: "Nivo 1: Pozdravi",
      fill: [
        { text: "___ , how are you?", answer: "Hello", options: ["Hello", "Goodbye", "Thanks", "Please"] },
        { text: "Good ___ , see you in the morning.", answer: "night", options: ["morning", "evening", "night", "afternoon"] },
      ],
      match: [
        { pairs: [{ left: "hello", right: "zdravo" }, { left: "goodbye", right: "dovidjenja" }, { left: "please", right: "molim" }, { left: "thank you", right: "hvala" }, { left: "yes", right: "da" }] },
        { pairs: [{ left: "good morning", right: "dobro jutro" }, { left: "good night", right: "laku noc" }, { left: "sorry", right: "izvini" }, { left: "no", right: "ne" }, { left: "welcome", right: "dobrodosao" }] },
      ],
      audio: [{ sentence: "Good morning", tokens: ["Good", "morning", "night", "evening"] }],
      pronounce: [{ sentence: "Good morning" }],
    },
    {
      title: "Nivo 2: Predstavljanje",
      fill: [
        { text: "What is your ___ ? My name is Ana.", answer: "name", options: ["name", "friend", "city", "number"] },
        { text: "Nice to ___ you.", answer: "meet", options: ["meet", "see", "know", "look"] },
      ],
      match: [
        { pairs: [{ left: "name", right: "ime" }, { left: "friend", right: "prijatelj" }, { left: "city", right: "grad" }, { left: "number", right: "broj" }, { left: "country", right: "zemlja" }] },
        { pairs: [{ left: "I am", right: "ja sam" }, { left: "you are", right: "ti si" }, { left: "he is", right: "on je" }, { left: "she is", right: "ona je" }, { left: "we are", right: "mi smo" }] },
      ],
      audio: [{ sentence: "Nice to meet you", tokens: ["Nice", "to", "meet", "you"] }],
      pronounce: [{ sentence: "Nice to meet you" }],
    },
  ],

  "Brojevi 1-10": [
    {
      title: "Nivo 1: Brojevi do deset",
      fill: [
        { text: "One, two, ___ , four.", answer: "three", options: ["three", "thirty", "third", "thirteen"] },
        { text: "Five and five is ___ .", answer: "ten", options: ["ten", "two", "five", "nine"] },
      ],
      match: [
        { pairs: [{ left: "one", right: "jedan" }, { left: "two", right: "dva" }, { left: "three", right: "tri" }, { left: "four", right: "cetiri" }, { left: "five", right: "pet" }] },
        { pairs: [{ left: "six", right: "sest" }, { left: "seven", right: "sedam" }, { left: "eight", right: "osam" }, { left: "nine", right: "devet" }, { left: "ten", right: "deset" }] },
      ],
      audio: [{ sentence: "One two three four five", tokens: ["One", "two", "three", "four", "five"] }],
      pronounce: [{ sentence: "I have two brothers" }],
    },
    {
      title: "Nivo 2: Brojevi u recenici",
      fill: [
        { text: "I have ___ sisters.", answer: "two", options: ["two", "twice", "second", "twelve"] },
        { text: "There are ___ days in a week.", answer: "seven", options: ["seven", "six", "ten", "twelve"] },
      ],
      match: [
        { pairs: [{ left: "first", right: "prvi" }, { left: "second", right: "drugi" }, { left: "third", right: "treci" }, { left: "fourth", right: "cetvrti" }, { left: "fifth", right: "peti" }] },
        { pairs: [{ left: "twenty", right: "dvadeset" }, { left: "thirty", right: "trideset" }, { left: "hundred", right: "sto" }, { left: "thousand", right: "hiljada" }, { left: "zero", right: "nula" }] },
      ],
      audio: [{ sentence: "I am twenty years old", tokens: ["I", "am", "twenty", "years", "old"] }],
      pronounce: [{ sentence: "There are seven days in a week" }],
    },
  ],

  "Dani i vreme": [
    {
      title: "Nivo 1: Dani u nedelji",
      fill: [
        { text: "Today is ___ , tomorrow is Tuesday.", answer: "Monday", options: ["Monday", "January", "Morning", "Week"] },
        { text: "Saturday and ___ are the weekend.", answer: "Sunday", options: ["Sunday", "Thursday", "Monday", "Friday"] },
      ],
      match: [
        { pairs: [{ left: "Monday", right: "ponedeljak" }, { left: "Tuesday", right: "utorak" }, { left: "Wednesday", right: "sreda" }, { left: "Thursday", right: "cetvrtak" }, { left: "Friday", right: "petak" }] },
        { pairs: [{ left: "Saturday", right: "subota" }, { left: "Sunday", right: "nedelja" }, { left: "today", right: "danas" }, { left: "tomorrow", right: "sutra" }, { left: "yesterday", right: "juce" }] },
      ],
      audio: [{ sentence: "Today is Monday", tokens: ["Today", "is", "Monday"] }],
      pronounce: [{ sentence: "Today is Monday" }],
    },
    {
      title: "Nivo 2: Vreme i sat",
      fill: [
        { text: "It is ___ o'clock.", answer: "three", options: ["three", "third", "thirty", "thirteen"] },
        { text: "The meeting is at half ___ six.", answer: "past", options: ["past", "to", "of", "for"] },
      ],
      match: [
        { pairs: [{ left: "morning", right: "jutro" }, { left: "afternoon", right: "popodne" }, { left: "evening", right: "vece" }, { left: "night", right: "noc" }, { left: "noon", right: "podne" }] },
        { pairs: [{ left: "hour", right: "sat" }, { left: "minute", right: "minut" }, { left: "early", right: "rano" }, { left: "late", right: "kasno" }, { left: "now", right: "sada" }] },
      ],
      audio: [{ sentence: "The meeting is at half past six", tokens: ["The", "meeting", "is", "at", "half", "past", "six"] }],
      pronounce: [{ sentence: "It is three o'clock" }],
    },
  ],

  "Porodica": [
    {
      title: "Nivo 1: Clanovi porodice",
      fill: [
        { text: "My father and my ___ are my parents.", answer: "mother", options: ["mother", "brother", "uncle", "son"] },
        { text: "My sister's son is my ___ .", answer: "nephew", options: ["nephew", "cousin", "uncle", "brother"] },
      ],
      match: [
        { pairs: [{ left: "mother", right: "majka" }, { left: "father", right: "otac" }, { left: "sister", right: "sestra" }, { left: "brother", right: "brat" }, { left: "parents", right: "roditelji" }] },
        { pairs: [{ left: "son", right: "sin" }, { left: "daughter", right: "cerka" }, { left: "grandmother", right: "baka" }, { left: "grandfather", right: "deka" }, { left: "child", right: "dete" }] },
      ],
      audio: [{ sentence: "I have one brother and two sisters", tokens: ["I", "have", "one", "brother", "and", "two", "sisters"] }],
      pronounce: [{ sentence: "I have a big family" }],
    },
    {
      title: "Nivo 2: Porodica u recenici",
      fill: [
        { text: "My aunt's daughter is my ___ .", answer: "cousin", options: ["cousin", "sister", "niece", "aunt"] },
        { text: "My mother's brother is my ___ .", answer: "uncle", options: ["uncle", "father", "cousin", "nephew"] },
      ],
      match: [
        { pairs: [{ left: "aunt", right: "tetka" }, { left: "uncle", right: "ujak" }, { left: "wife", right: "zena" }, { left: "husband", right: "muz" }, { left: "baby", right: "beba" }] },
        { pairs: [{ left: "family", right: "porodica" }, { left: "married", right: "ozenjen" }, { left: "single", right: "sam" }, { left: "young", right: "mlad" }, { left: "old", right: "star" }] },
      ],
      audio: [{ sentence: "My family lives in Belgrade", tokens: ["My", "family", "lives", "in", "Belgrade"] }],
      pronounce: [{ sentence: "My family lives in Belgrade" }],
    },
  ],

  "U kaficu": [
    {
      title: "Nivo 1: Narucivanje",
      fill: [
        { text: "I would like a cup of ___ .", answer: "coffee", options: ["coffee", "bread", "apple", "rice"] },
        { text: "Can I see the ___ , please?", answer: "menu", options: ["menu", "bill", "table", "chair"] },
      ],
      match: [
        { pairs: [{ left: "water", right: "voda" }, { left: "bread", right: "hleb" }, { left: "milk", right: "mleko" }, { left: "juice", right: "sok" }, { left: "bill", right: "racun" }] },
        { pairs: [{ left: "coffee", right: "kafa" }, { left: "tea", right: "caj" }, { left: "sugar", right: "secer" }, { left: "plate", right: "tanjir" }, { left: "fork", right: "viljuska" }] },
      ],
      audio: [{ sentence: "I would like a coffee", tokens: ["I", "would", "like", "a", "coffee"] }],
      pronounce: [{ sentence: "A glass of water, please" }],
    },
    {
      title: "Nivo 2: U kaficu",
      fill: [
        { text: "The ___ is too hot.", answer: "soup", options: ["soup", "salad", "juice", "cake"] },
        { text: "Can I have the ___ , please? I want to pay.", answer: "bill", options: ["bill", "menu", "fork", "cup"] },
      ],
      match: [
        { pairs: [{ left: "waiter", right: "konobar" }, { left: "table", right: "sto" }, { left: "chair", right: "stolica" }, { left: "glass", right: "casa" }, { left: "napkin", right: "salveta" }] },
        { pairs: [{ left: "breakfast", right: "dorucak" }, { left: "lunch", right: "rucak" }, { left: "dinner", right: "vecera" }, { left: "dessert", right: "dezert" }, { left: "hungry", right: "gladan" }] },
      ],
      audio: [{ sentence: "Can I have the bill please", tokens: ["Can", "I", "have", "the", "bill", "please"] }],
      pronounce: [{ sentence: "The coffee is very good" }],
    },
  ],

  "Putovanje i grad": [
    {
      title: "Nivo 1: U gradu",
      fill: [
        { text: "Where is the train ___ ?", answer: "station", options: ["station", "street", "shop", "room"] },
        { text: "Turn left at the traffic ___ .", answer: "lights", options: ["lights", "cars", "roads", "signs"] },
      ],
      match: [
        { pairs: [{ left: "station", right: "stanica" }, { left: "ticket", right: "karta" }, { left: "hotel", right: "hotel" }, { left: "street", right: "ulica" }, { left: "airport", right: "aerodrom" }] },
        { pairs: [{ left: "map", right: "mapa" }, { left: "city", right: "grad" }, { left: "train", right: "voz" }, { left: "bus", right: "autobus" }, { left: "taxi", right: "taksi" }] },
      ],
      audio: [{ sentence: "Where is the train station", tokens: ["Where", "is", "the", "train", "station"] }],
      pronounce: [{ sentence: "Turn left at the traffic lights" }],
    },
    {
      title: "Nivo 2: Putovanje",
      fill: [
        { text: "How much is a ___ to the city centre?", answer: "ticket", options: ["ticket", "map", "bag", "key"] },
        { text: "I need a ___ for tonight.", answer: "room", options: ["room", "city", "bus", "card"] },
      ],
      match: [
        { pairs: [{ left: "passport", right: "pasos" }, { left: "luggage", right: "prtljag" }, { left: "reservation", right: "rezervacija" }, { left: "departure", right: "polazak" }, { left: "arrival", right: "dolazak" }] },
        { pairs: [{ left: "left", right: "levo" }, { left: "right", right: "desno" }, { left: "straight", right: "pravo" }, { left: "near", right: "blizu" }, { left: "far", right: "daleko" }] },
      ],
      audio: [{ sentence: "How much is a ticket", tokens: ["How", "much", "is", "a", "ticket"] }],
      pronounce: [{ sentence: "I need a room for tonight" }],
    },
  ],
};

async function main() {
  const allLessons = await db.select({ id: lessons.id, title: lessons.title }).from(lessons);

  if (allLessons.length === 0) {
    console.log("Nema lekcija u bazi. Prvo pokreni seed za lekcije.");
    return;
  }

  for (const lesson of allLessons) {
    // brise stare nivoe (i njihova pitanja) da seed moze da se pokrene vise puta
    await db.delete(levels).where(eq(levels.lessonId, lesson.id));

    const defs = SADRZAJ[lesson.title];

    if (!defs || defs.length === 0) {
      console.log("Lekcija \"" + lesson.title + "\": nema sadrzaja, preskacem.");
      continue;
    }

    for (let i = 0; i < defs.length; i++) {
      const def = defs[i];

      const [level] = await db
        .insert(levels)
        .values({ lessonId: lesson.id, position: i + 1, title: def.title })
        .returning({ id: levels.id });

      const rows: (typeof questions.$inferInsert)[] = [];
      let pos = 1;

      const fill = (q: Fill) =>
        rows.push({
          lessonId: lesson.id,
          levelId: level.id,
          type: "fill",
          text: q.text,
          correctAnswer: q.answer,
          options: q.options,
          data: {},
          position: pos++,
        });

      const match = (q: Match) =>
        rows.push({
          lessonId: lesson.id,
          levelId: level.id,
          type: "match",
          text: "Povezi reci sa prevodom.",
          correctAnswer: q.pairs.map((p) => p.left + "=" + p.right).join("|"),
          options: [],
          data: { pairs: q.pairs },
          position: pos++,
        });

      const audio = (q: Audio) =>
        rows.push({
          lessonId: lesson.id,
          levelId: level.id,
          type: "audio",
          text: "Poslusaj i sastavi recenicu.",
          correctAnswer: q.sentence,
          options: [],
          data: { sentence: q.sentence, tokens: shuffle(q.tokens) },
          position: pos++,
        });

      const pronounce = (q: Pronounce) =>
        rows.push({
          lessonId: lesson.id,
          levelId: level.id,
          type: "pronounce",
          text: "Izgovori recenicu.",
          correctAnswer: q.sentence,
          options: [],
          data: { sentence: q.sentence },
          position: pos++,
        });

      // 6 pitanja po nivou: 2 dopunjavanje, 2 povezivanje, 1 audio, 1 izgovor
      fill(def.fill[0]);
      fill(def.fill[1]);
      match(def.match[0]);
      match(def.match[1]);
      audio(def.audio[0]);
      pronounce(def.pronounce[0]);

      await db.insert(questions).values(rows);
    }

    console.log("Lekcija \"" + lesson.title + "\": " + defs.length + " nivoa.");
  }

  console.log("Gotovo.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
