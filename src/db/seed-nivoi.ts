// ============================================================
// PUTANJA U PROJEKTU: src/db/seed-nivoi.ts
// Pokretanje: npx tsx src/db/seed-nivoi.ts
// Pravi 5 nivoa po lekciji, po 10 pitanja (4 tipa).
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

const LEVELS: LevelDef[] = [
  {
    title: "Nivo 1: Pozdravi i osnovne reci",
    fill: [
      { text: "___ , how are you?", answer: "Hello", options: ["Hello", "Goodbye", "Thanks", "Please"] },
      { text: "Good ___ , see you in the morning.", answer: "morning", options: ["morning", "evening", "night", "afternoon"] },
      { text: "Thank you very ___ .", answer: "much", options: ["much", "many", "lot", "more"] },
      { text: "What is your ___ ? My name is Ana.", answer: "name", options: ["name", "friend", "city", "number"] },
    ],
    match: [
      { pairs: [{ left: "hello", right: "zdravo" }, { left: "goodbye", right: "dovidjenja" }, { left: "please", right: "molim" }, { left: "thank you", right: "hvala" }, { left: "yes", right: "da" }] },
      { pairs: [{ left: "good morning", right: "dobro jutro" }, { left: "good night", right: "laku noc" }, { left: "sorry", right: "izvini" }, { left: "no", right: "ne" }, { left: "welcome", right: "dobrodosao" }] },
    ],
    audio: [
      { sentence: "Good morning", tokens: ["Good", "morning", "night", "evening"] },
      { sentence: "Nice to meet you", tokens: ["Nice", "to", "meet", "you"] },
    ],
    pronounce: [{ sentence: "Good morning" }, { sentence: "Thank you very much" }],
  },
  {
    title: "Nivo 2: Hrana i pice",
    fill: [
      { text: "I would like a cup of ___ .", answer: "coffee", options: ["coffee", "bread", "apple", "rice"] },
      { text: "Can I see the ___ , please?", answer: "menu", options: ["menu", "bill", "table", "chair"] },
      { text: "The ___ is too hot.", answer: "soup", options: ["soup", "salad", "juice", "cake"] },
      { text: "She drinks ___ every morning.", answer: "milk", options: ["milk", "meat", "fish", "cheese"] },
    ],
    match: [
      { pairs: [{ left: "water", right: "voda" }, { left: "bread", right: "hleb" }, { left: "milk", right: "mleko" }, { left: "juice", right: "sok" }, { left: "bill", right: "racun" }] },
      { pairs: [{ left: "coffee", right: "kafa" }, { left: "tea", right: "caj" }, { left: "sugar", right: "secer" }, { left: "plate", right: "tanjir" }, { left: "fork", right: "vile" }] },
    ],
    audio: [
      { sentence: "I would like a coffee", tokens: ["I", "would", "like", "a", "coffee"] },
      { sentence: "Can I have the bill please", tokens: ["Can", "I", "have", "the", "bill", "please"] },
    ],
    pronounce: [{ sentence: "A glass of water, please" }, { sentence: "The coffee is very good" }],
  },
  {
    title: "Nivo 3: Svakodnevni glagoli",
    fill: [
      { text: "I ___ to work by bus.", answer: "go", options: ["go", "eat", "read", "sleep"] },
      { text: "She ___ English every day.", answer: "studies", options: ["studies", "study", "studying", "studied"] },
      { text: "We ___ dinner at seven.", answer: "have", options: ["have", "make", "do", "take"] },
      { text: "He ___ television in the evening.", answer: "watches", options: ["watches", "looks", "sees", "reads"] },
    ],
    match: [
      { pairs: [{ left: "go", right: "ici" }, { left: "eat", right: "jesti" }, { left: "drink", right: "piti" }, { left: "read", right: "citati" }, { left: "sleep", right: "spavati" }] },
      { pairs: [{ left: "work", right: "raditi" }, { left: "study", right: "uciti" }, { left: "watch", right: "gledati" }, { left: "listen", right: "slusati" }, { left: "write", right: "pisati" }] },
    ],
    audio: [
      { sentence: "I go to work by bus", tokens: ["I", "go", "to", "work", "by", "bus"] },
      { sentence: "She studies English every day", tokens: ["She", "studies", "English", "every", "day"] },
    ],
    pronounce: [{ sentence: "We have dinner at seven" }, { sentence: "He watches television" }],
  },
  {
    title: "Nivo 4: Grad i putovanje",
    fill: [
      { text: "Where is the train ___ ?", answer: "station", options: ["station", "street", "shop", "room"] },
      { text: "How much is a ___ to the city centre?", answer: "ticket", options: ["ticket", "map", "bag", "key"] },
      { text: "Turn left at the traffic ___ .", answer: "lights", options: ["lights", "cars", "roads", "signs"] },
      { text: "I need a ___ for tonight.", answer: "room", options: ["room", "city", "bus", "card"] },
    ],
    match: [
      { pairs: [{ left: "station", right: "stanica" }, { left: "ticket", right: "karta" }, { left: "hotel", right: "hotel" }, { left: "street", right: "ulica" }, { left: "airport", right: "aerodrom" }] },
      { pairs: [{ left: "map", right: "mapa" }, { left: "city", right: "grad" }, { left: "train", right: "voz" }, { left: "bus", right: "autobus" }, { left: "taxi", right: "taksi" }] },
    ],
    audio: [
      { sentence: "Where is the train station", tokens: ["Where", "is", "the", "train", "station"] },
      { sentence: "How much is a ticket", tokens: ["How", "much", "is", "a", "ticket"] },
    ],
    pronounce: [{ sentence: "Turn left at the traffic lights" }, { sentence: "I need a room for tonight" }],
  },
  {
    title: "Nivo 5: Vreme i brojevi",
    fill: [
      { text: "It is ___ o'clock.", answer: "three", options: ["three", "third", "thirty", "thirteen"] },
      { text: "Today is ___ .", answer: "Monday", options: ["Monday", "January", "Morning", "Week"] },
      { text: "I have ___ brothers.", answer: "two", options: ["two", "twice", "second", "twelve"] },
      { text: "The meeting is at half ___ six.", answer: "past", options: ["past", "to", "of", "for"] },
    ],
    match: [
      { pairs: [{ left: "one", right: "jedan" }, { left: "two", right: "dva" }, { left: "three", right: "tri" }, { left: "Monday", right: "ponedeljak" }, { left: "Sunday", right: "nedelja" }] },
      { pairs: [{ left: "morning", right: "jutro" }, { left: "evening", right: "vece" }, { left: "night", right: "noc" }, { left: "today", right: "danas" }, { left: "tomorrow", right: "sutra" }] },
    ],
    audio: [
      { sentence: "The meeting is at half past six", tokens: ["The", "meeting", "is", "at", "half", "past", "six"] },
      { sentence: "Today is Monday", tokens: ["Today", "is", "Monday"] },
    ],
    pronounce: [{ sentence: "It is three o'clock" }, { sentence: "I have two brothers" }],
  },
];

async function main() {
  const allLessons = await db.select({ id: lessons.id, title: lessons.title }).from(lessons);

  if (allLessons.length === 0) {
    console.log("Nema lekcija u bazi. Prvo pokreni seed za lekcije.");
    return;
  }

  for (const lesson of allLessons) {
    // brise stare nivoe (i njihova pitanja) da seed moze da se pokrene vise puta
    await db.delete(levels).where(eq(levels.lessonId, lesson.id));

    for (let i = 0; i < LEVELS.length; i++) {
      const def = LEVELS[i];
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
          correctAnswer: q.pairs.map((p) => `${p.left}=${p.right}`).join("|"),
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

      // 10 pitanja po nivou: 4 dopunjavanje, 2 povezivanje, 2 audio, 2 izgovor
      fill(def.fill[0]);
      fill(def.fill[1]);
      match(def.match[0]);
      audio(def.audio[0]);
      fill(def.fill[2]);
      pronounce(def.pronounce[0]);
      fill(def.fill[3]);
      match(def.match[1]);
      audio(def.audio[1]);
      pronounce(def.pronounce[1]);

      await db.insert(questions).values(rows);
    }

    console.log(`Lekcija "${lesson.title}": 5 nivoa, 50 pitanja.`);
  }

  console.log("Gotovo.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
