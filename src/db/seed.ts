import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  attempts,
  languages,
  lessons,
  progress,
  questions,
  users,
  wordProgress,
  words,
} from "./schema";

type Lekcija = {
  title: string;
  description: string;
  level: string;
  words: [string, string][];
  questions: { text: string; correctAnswer: string; options: string[] }[];
};

const engleskiSadrzaj: Lekcija[] = [
  {
    title: "Pozdravi i predstavljanje",
    description: "Osnovni pozdravi i kako se predstaviti.",
    level: "beginner",
    words: [
      ["hello", "zdravo"],
      ["good morning", "dobro jutro"],
      ["my name is", "moje ime je"],
      ["nice to meet you", "drago mi je"],
    ],
    questions: [
      { text: "Sta znaci 'hello'?", correctAnswer: "zdravo", options: ["zdravo", "dovidjenja", "hvala", "molim"] },
      { text: "Kako se kaze 'dobro jutro'?", correctAnswer: "good morning", options: ["good night", "good morning", "good luck", "good bye"] },
    ],
  },
  {
    title: "U kaficu",
    description: "Narucivanje pica i osnovni izrazi u kaficu.",
    level: "beginner",
    words: [
      ["coffee", "kafa"],
      ["water", "voda"],
      ["the bill", "racun"],
      ["menu", "meni"],
    ],
    questions: [
      { text: "Sta znaci 'coffee'?", correctAnswer: "kafa", options: ["voda", "sok", "kafa", "caj"] },
      { text: "Kako se kaze 'racun'?", correctAnswer: "the bill", options: ["the menu", "the bill", "the table", "the order"] },
    ],
  },
  {
    title: "Brojevi 1-10",
    description: "Brojevi i kako se koriste u svakodnevnom govoru.",
    level: "beginner",
    words: [
      ["one", "jedan"],
      ["three", "tri"],
      ["seven", "sedam"],
      ["ten", "deset"],
    ],
    questions: [
      { text: "Sta znaci 'seven'?", correctAnswer: "sedam", options: ["sest", "sedam", "osam", "devet"] },
      { text: "Kako se kaze 'deset'?", correctAnswer: "ten", options: ["two", "five", "ten", "twelve"] },
    ],
  },
  {
    title: "Dani i vreme",
    description: "Dani u nedelji i osnovni izrazi za vreme.",
    level: "beginner",
    words: [
      ["Monday", "ponedeljak"],
      ["Friday", "petak"],
      ["today", "danas"],
      ["tomorrow", "sutra"],
    ],
    questions: [
      { text: "Sta znaci 'Friday'?", correctAnswer: "petak", options: ["cetvrtak", "petak", "subota", "nedelja"] },
      { text: "Kako se kaze 'sutra'?", correctAnswer: "tomorrow", options: ["today", "yesterday", "tomorrow", "tonight"] },
    ],
  },
  {
    title: "Porodica",
    description: "Clanovi porodice i kako predstaviti svoju familiju.",
    level: "beginner",
    words: [
      ["mother", "majka"],
      ["father", "otac"],
      ["sister", "sestra"],
      ["brother", "brat"],
    ],
    questions: [
      { text: "Sta znaci 'sister'?", correctAnswer: "sestra", options: ["majka", "sestra", "cerka", "tetka"] },
      { text: "Kako se kaze 'otac'?", correctAnswer: "father", options: ["brother", "father", "uncle", "son"] },
    ],
  },
  {
    title: "Putovanje i grad",
    description: "Reci koje trebaju na putovanju i u gradu.",
    level: "beginner",
    words: [
      ["airport", "aerodrom"],
      ["train station", "zeleznicka stanica"],
      ["ticket", "karta"],
      ["hotel", "hotel"],
    ],
    questions: [
      { text: "Sta znaci 'ticket'?", correctAnswer: "karta", options: ["karta", "kofer", "pasos", "adresa"] },
      { text: "Kako se kaze 'aerodrom'?", correctAnswer: "airport", options: ["station", "airport", "harbour", "garage"] },
    ],
  },
];

const nemackiSadrzaj: Lekcija[] = [
  {
    title: "Begrussungen",
    description: "Osnovni pozdravi na nemackom.",
    level: "beginner",
    words: [
      ["hallo", "zdravo"],
      ["guten tag", "dobar dan"],
      ["tschus", "cao"],
      ["danke", "hvala"],
    ],
    questions: [
      { text: "Sta znaci 'hallo'?", correctAnswer: "zdravo", options: ["zdravo", "hvala", "izvini", "laku noc"] },
      { text: "Kako se kaze 'hvala'?", correctAnswer: "danke", options: ["bitte", "danke", "hallo", "tschus"] },
    ],
  },
];

async function ubaciLekcije(languageId: string, authorId: string, sadrzaj: Lekcija[]) {
  const idjevi: string[] = [];

  for (const l of sadrzaj) {
    const [lekcija] = await db
      .insert(lessons)
      .values({
        languageId,
        authorId,
        title: l.title,
        description: l.description,
        level: l.level,
      })
      .returning();

    idjevi.push(lekcija.id);

    const reci = await db
      .insert(words)
      .values(
        l.words.map(([term, translation]) => ({
          lessonId: lekcija.id,
          term,
          translation,
        })),
      )
      .returning();

    await db.insert(questions).values(
      l.questions.map((q, i) => ({
        lessonId: lekcija.id,
        wordId: reci[Math.min(i, reci.length - 1)].id,
        text: q.text,
        correctAnswer: q.correctAnswer,
        options: q.options,
      })),
    );
  }

  return idjevi;
}

async function main() {
  console.log("Brisem postojece podatke...");

  await db.delete(wordProgress);
  await db.delete(attempts);
  await db.delete(progress);
  await db.delete(questions);
  await db.delete(words);
  await db.delete(lessons);
  await db.delete(users);
  await db.delete(languages);

  console.log("Ubacujem jezike...");
  const [engleski, nemacki] = await db
    .insert(languages)
    .values([
      { name: "Engleski", code: "en" },
      { name: "Nemacki", code: "de" },
    ])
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

  console.log("Ubacujem engleske lekcije...");
  const engleske = await ubaciLekcije(engleski.id, admin.id, engleskiSadrzaj);

  console.log("Ubacujem nemacke lekcije...");
  await ubaciLekcije(nemacki.id, admin.id, nemackiSadrzaj);

  console.log("Ubacujem napredak i pokusaje ucenika...");
  await db.insert(progress).values([
    { userId: ucenik.id, lessonId: engleske[0], completed: true, bestScore: 85 },
  ]);

  await db.insert(attempts).values([
    { userId: ucenik.id, lessonId: engleske[0], type: "quiz", score: 85 },
  ]);

  const prveReci = await db.select().from(words).limit(2);
  if (prveReci.length) {
    await db.insert(wordProgress).values(
      prveReci.map((r) => ({ userId: ucenik.id, wordId: r.id, known: true })),
    );
  }

  console.log("Gotovo.");
  console.log("Author:  admin@platforma.rs / admin123");
  console.log("Ucenik:  ucenik@platforma.rs / ucenik123");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed nije prosao:", err);
  process.exit(1);
});
