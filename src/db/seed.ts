// ============================================================
// PUTANJA U PROJEKTU: src/db/seed.ts
// Pokretanje: npx tsx src/db/seed.ts
// Jedna lekcija, pet nivoa, po 10 pitanja u svakom.
// Ostale lekcije namerno ne postoje.
// ============================================================
import "dotenv/config";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { db } from "./index";
import {
  attempts,
  languages,
  lessons,
  levels,
  progress,
  questions,
  users,
  wordProgress,
  words,
} from "./schema";

type Fill = { text: string; answer: string; options: string[] };
type Match = { pairs: { left: string; right: string }[] };
type Audio = { sentence: string; tokens: string[] };
type Pronounce = { sentence: string };

type Nivo = {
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

const LEKCIJA = {
  title: "Pozdravi i predstavljanje",
  description: "Osnovni pozdravi i kako se predstaviti.",
  level: "beginner",
  words: [
    ["hello", "zdravo"],
    ["good morning", "dobro jutro"],
    ["my name is", "moje ime je"],
    ["nice to meet you", "drago mi je"],
  ] as [string, string][],
};

const NIVOI: Nivo[] = [
  // ---------------- NIVO 1 ----------------
  {
    title: "Nivo 1: Pozdravi",
    fill: [
      { text: "___ , how are you?", answer: "Hello", options: ["Hello", "Goodbye", "Thanks", "Please"] },
      { text: "Good ___ , see you in the morning.", answer: "night", options: ["morning", "evening", "night", "afternoon"] },
      { text: "Good ___ ! It is 8 in the evening.", answer: "evening", options: ["morning", "evening", "night", "afternoon"] },
    ],
    match: [
      {
        pairs: [
          { left: "hello", right: "zdravo" },
          { left: "goodbye", right: "dovidjenja" },
          { left: "please", right: "molim" },
          { left: "thank you", right: "hvala" },
          { left: "yes", right: "da" },
        ],
      },
      {
        pairs: [
          { left: "good morning", right: "dobro jutro" },
          { left: "good night", right: "laku noc" },
          { left: "sorry", right: "izvini" },
          { left: "no", right: "ne" },
          { left: "welcome", right: "dobrodosao" },
        ],
      },
      {
        pairs: [
          { left: "hi", right: "cao" },
          { left: "bye", right: "cao" },
          { left: "ok", right: "u redu" },
          { left: "excuse me", right: "izvinite" },
          { left: "good afternoon", right: "dobar dan" },
        ],
      },
    ],
    audio: [
      { sentence: "Good morning", tokens: ["Good", "morning", "night", "evening"] },
      { sentence: "Good evening", tokens: ["Good", "evening", "morning", "night"] },
    ],
    pronounce: [{ sentence: "Good morning" }, { sentence: "Good evening" }],
  },

  // ---------------- NIVO 2 ----------------
  {
    title: "Nivo 2: Predstavljanje",
    fill: [
      { text: "What is your ___ ? My name is Ana.", answer: "name", options: ["name", "friend", "city", "number"] },
      { text: "Nice to ___ you.", answer: "meet", options: ["meet", "see", "know", "look"] },
      { text: "I ___ from Serbia.", answer: "am", options: ["am", "is", "are", "be"] },
    ],
    match: [
      {
        pairs: [
          { left: "name", right: "ime" },
          { left: "friend", right: "prijatelj" },
          { left: "city", right: "grad" },
          { left: "number", right: "broj" },
          { left: "country", right: "zemlja" },
        ],
      },
      {
        pairs: [
          { left: "I am", right: "ja sam" },
          { left: "you are", right: "ti si" },
          { left: "he is", right: "on je" },
          { left: "she is", right: "ona je" },
          { left: "we are", right: "mi smo" },
        ],
      },
      {
        pairs: [
          { left: "who", right: "ko" },
          { left: "what", right: "sta" },
          { left: "where", right: "gde" },
          { left: "how old", right: "koliko godina" },
          { left: "why", right: "zasto" },
        ],
      },
    ],
    audio: [
      { sentence: "Nice to meet you", tokens: ["Nice", "to", "meet", "you"] },
      { sentence: "My name is Ana", tokens: ["My", "name", "is", "Ana"] },
    ],
    pronounce: [{ sentence: "Nice to meet you" }, { sentence: "My name is Ana" }],
  },

  // ---------------- NIVO 3 ----------------
  {
    title: "Nivo 3: Kako si",
    fill: [
      { text: "How ___ you?", answer: "are", options: ["are", "is", "am", "be"] },
      { text: "I am ___ , thank you.", answer: "fine", options: ["fine", "name", "from", "old"] },
      { text: "See you ___ !", answer: "later", options: ["later", "letter", "late", "last"] },
    ],
    match: [
      {
        pairs: [
          { left: "fine", right: "dobro" },
          { left: "tired", right: "umorno" },
          { left: "happy", right: "srecno" },
          { left: "busy", right: "zauzeto" },
          { left: "sad", right: "tuzno" },
        ],
      },
      {
        pairs: [
          { left: "how are you", right: "kako si" },
          { left: "I am fine", right: "ja sam dobro" },
          { left: "and you", right: "a ti" },
          { left: "see you", right: "vidimo se" },
          { left: "thank you", right: "hvala" },
        ],
      },
      {
        pairs: [
          { left: "morning", right: "jutro" },
          { left: "afternoon", right: "popodne" },
          { left: "evening", right: "vece" },
          { left: "night", right: "noc" },
          { left: "today", right: "danas" },
        ],
      },
    ],
    audio: [
      { sentence: "How are you", tokens: ["How", "are", "you", "is"] },
      { sentence: "I am fine thank you", tokens: ["I", "am", "fine", "thank", "you"] },
    ],
    pronounce: [{ sentence: "How are you" }, { sentence: "I am fine" }],
  },

  // ---------------- NIVO 4 ----------------
  {
    title: "Nivo 4: Odakle si",
    fill: [
      { text: "Where are you ___ ?", answer: "from", options: ["from", "of", "at", "in"] },
      { text: "I am from ___ .", answer: "Belgrade", options: ["Belgrade", "Serbian", "Serbia", "Serb"] },
      { text: "Do you ___ English?", answer: "speak", options: ["speak", "say", "tell", "talk"] },
    ],
    match: [
      {
        pairs: [
          { left: "Serbia", right: "Srbija" },
          { left: "England", right: "Engleska" },
          { left: "Germany", right: "Nemacka" },
          { left: "France", right: "Francuska" },
          { left: "Italy", right: "Italija" },
        ],
      },
      {
        pairs: [
          { left: "English", right: "engleski" },
          { left: "Serbian", right: "srpski" },
          { left: "German", right: "nemacki" },
          { left: "French", right: "francuski" },
          { left: "Italian", right: "italijanski" },
        ],
      },
      {
        pairs: [
          { left: "student", right: "student" },
          { left: "teacher", right: "ucitelj" },
          { left: "family", right: "porodica" },
          { left: "city", right: "grad" },
          { left: "language", right: "jezik" },
        ],
      },
    ],
    audio: [
      { sentence: "Where are you from", tokens: ["Where", "are", "you", "from"] },
      { sentence: "I speak English", tokens: ["I", "speak", "English", "Serbian"] },
    ],
    pronounce: [{ sentence: "I am from Serbia" }, { sentence: "I speak English" }],
  },

  // ---------------- NIVO 5 ----------------
  {
    title: "Nivo 5: Ponavljanje",
    fill: [
      { text: "___ , my name is Marko.", answer: "Hello", options: ["Hello", "Goodbye", "Sorry", "Please"] },
      { text: "Have a nice ___ !", answer: "day", options: ["day", "night", "name", "city"] },
      { text: "How are you ___ ?", answer: "today", options: ["today", "tomorrow", "yesterday", "now"] },
    ],
    match: [
      {
        pairs: [
          { left: "good morning", right: "dobro jutro" },
          { left: "good afternoon", right: "dobar dan" },
          { left: "good evening", right: "dobro vece" },
          { left: "good night", right: "laku noc" },
          { left: "goodbye", right: "dovidjenja" },
        ],
      },
      {
        pairs: [
          { left: "my name is", right: "moje ime je" },
          { left: "I am from", right: "ja sam iz" },
          { left: "nice to meet you", right: "drago mi je" },
          { left: "how are you", right: "kako si" },
          { left: "see you later", right: "vidimo se kasnije" },
        ],
      },
      {
        pairs: [
          { left: "friend", right: "prijatelj" },
          { left: "student", right: "student" },
          { left: "teacher", right: "ucitelj" },
          { left: "name", right: "ime" },
          { left: "city", right: "grad" },
        ],
      },
    ],
    audio: [
      { sentence: "Good afternoon", tokens: ["Good", "afternoon", "morning", "evening"] },
      { sentence: "See you tomorrow", tokens: ["See", "you", "tomorrow", "today"] },
    ],
    pronounce: [{ sentence: "See you tomorrow" }, { sentence: "Good afternoon" }],
  },
];

async function main() {
  console.log("Brisem postojece podatke...");

  try {
    await db.execute(sql`DELETE FROM level_results`);
  } catch {
    // tabela jos ne postoji
  }

  await db.delete(wordProgress);
  await db.delete(attempts);
  await db.delete(progress);
  await db.delete(questions);
  await db.delete(levels);
  await db.delete(words);
  await db.delete(lessons);
  await db.delete(users);
  await db.delete(languages);

  console.log("Ubacujem jezik...");
  const [engleski] = await db
    .insert(languages)
    .values([{ name: "Engleski", code: "en" }])
    .returning();

  console.log("Ubacujem korisnike...");
  const [admin, ucenik] = await db
    .insert(users)
    .values([
      {
        name: "Admin Platforma",
        email: "admin@platforma.rs",
        passwordHash: await bcrypt.hash("admin123", 10),
        role: "author",
        languageId: engleski.id,
      },
      {
        name: "Marko Markovic",
        email: "ucenik@platforma.rs",
        passwordHash: await bcrypt.hash("ucenik123", 10),
        role: "learner",
        languageId: engleski.id,
      },
    ])
    .returning();

  console.log("Ubacujem lekciju: " + LEKCIJA.title);
  const [lekcija] = await db
    .insert(lessons)
    .values({
      languageId: engleski.id,
      authorId: admin.id,
      title: LEKCIJA.title,
      description: LEKCIJA.description,
      level: LEKCIJA.level,
    })
    .returning();

  await db.insert(words).values(
    LEKCIJA.words.map(([term, translation]) => ({
      lessonId: lekcija.id,
      term,
      translation,
    })),
  );

  for (let i = 0; i < NIVOI.length; i++) {
    const def = NIVOI[i];

    const [nivo] = await db
      .insert(levels)
      .values({ lessonId: lekcija.id, position: i + 1, title: def.title })
      .returning({ id: levels.id });

    const rows: (typeof questions.$inferInsert)[] = [];
    let pos = 1;

    for (const q of def.fill) {
      rows.push({
        lessonId: lekcija.id,
        levelId: nivo.id,
        type: "fill",
        text: q.text,
        correctAnswer: q.answer,
        options: q.options,
        data: {},
        position: pos++,
      });
    }

    for (const q of def.match) {
      rows.push({
        lessonId: lekcija.id,
        levelId: nivo.id,
        type: "match",
        text: "Povezi reci sa prevodom.",
        correctAnswer: q.pairs.map((p) => p.left + "=" + p.right).join("|"),
        options: [],
        data: { pairs: q.pairs },
        position: pos++,
      });
    }

    for (const q of def.audio) {
      rows.push({
        lessonId: lekcija.id,
        levelId: nivo.id,
        type: "audio",
        text: "Poslusaj i sastavi recenicu.",
        correctAnswer: q.sentence,
        options: [],
        data: { sentence: q.sentence, tokens: shuffle(q.tokens) },
        position: pos++,
      });
    }

    for (const q of def.pronounce) {
      rows.push({
        lessonId: lekcija.id,
        levelId: nivo.id,
        type: "pronounce",
        text: "Izgovori recenicu.",
        correctAnswer: q.sentence,
        options: [],
        data: { sentence: q.sentence },
        position: pos++,
      });
    }

    await db.insert(questions).values(rows);
    console.log(def.title + ": " + rows.length + " pitanja.");
  }

  console.log("Gotovo. 1 lekcija, " + NIVOI.length + " nivoa.");
  console.log("Author:  admin@platforma.rs / admin123");
  console.log("Ucenik:  ucenik@platforma.rs / ucenik123");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed nije prosao:", err);
  process.exit(1);
});