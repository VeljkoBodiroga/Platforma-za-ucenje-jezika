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

async function main() {
  console.log("Brisem postojece podatke...");

  // redosled je vazan zbog stranih kljuceva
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

  console.log("Ubacujem lekcije...");
  const [lekcija1, lekcija2, lekcija3] = await db
    .insert(lessons)
    .values([
      {
        languageId: engleski.id,
        authorId: admin.id,
        title: "Pozdravi i predstavljanje",
        description: "Osnovni pozdravi i kako se predstaviti na engleskom.",
        level: "beginner",
      },
      {
        languageId: engleski.id,
        authorId: admin.id,
        title: "U kaficu",
        description: "Narucivanje pica i osnovni izrazi u kaficu.",
        level: "beginner",
      },
      {
        languageId: nemacki.id,
        authorId: admin.id,
        title: "Begrussungen",
        description: "Osnovni pozdravi na nemackom.",
        level: "beginner",
      },
    ])
    .returning();

  console.log("Ubacujem reci...");
  const reci1 = await db
    .insert(words)
    .values([
      { lessonId: lekcija1.id, term: "hello", translation: "zdravo", audioUrl: "/audio/hello.mp3" },
      { lessonId: lekcija1.id, term: "good morning", translation: "dobro jutro", audioUrl: "/audio/good-morning.mp3" },
      { lessonId: lekcija1.id, term: "my name is", translation: "moje ime je", audioUrl: "/audio/my-name-is.mp3" },
      { lessonId: lekcija1.id, term: "nice to meet you", translation: "drago mi je", audioUrl: "/audio/nice-to-meet-you.mp3" },
    ])
    .returning();

  const reci2 = await db
    .insert(words)
    .values([
      { lessonId: lekcija2.id, term: "coffee", translation: "kafa", audioUrl: "/audio/coffee.mp3" },
      { lessonId: lekcija2.id, term: "water", translation: "voda", audioUrl: "/audio/water.mp3" },
      { lessonId: lekcija2.id, term: "the bill", translation: "racun", audioUrl: "/audio/the-bill.mp3" },
    ])
    .returning();

  const reci3 = await db
    .insert(words)
    .values([
      { lessonId: lekcija3.id, term: "hallo", translation: "zdravo", audioUrl: "/audio/hallo.mp3" },
      { lessonId: lekcija3.id, term: "guten tag", translation: "dobar dan", audioUrl: "/audio/guten-tag.mp3" },
      { lessonId: lekcija3.id, term: "tschus", translation: "cao", audioUrl: "/audio/tschus.mp3" },
    ])
    .returning();

  console.log("Ubacujem pitanja...");
  await db.insert(questions).values([
    {
      lessonId: lekcija1.id,
      wordId: reci1[0].id,
      text: "Sta znaci 'hello'?",
      correctAnswer: "zdravo",
      options: ["zdravo", "dovidjenja", "hvala", "molim"],
    },
    {
      lessonId: lekcija1.id,
      wordId: reci1[1].id,
      text: "Kako se kaze 'dobro jutro'?",
      correctAnswer: "good morning",
      options: ["good night", "good morning", "good luck", "good bye"],
    },
    {
      lessonId: lekcija2.id,
      wordId: reci2[0].id,
      text: "Sta znaci 'coffee'?",
      correctAnswer: "kafa",
      options: ["voda", "sok", "kafa", "caj"],
    },
    {
      lessonId: lekcija2.id,
      wordId: reci2[2].id,
      text: "Kako se kaze 'racun'?",
      correctAnswer: "the bill",
      options: ["the menu", "the bill", "the table", "the order"],
    },
    {
      lessonId: lekcija3.id,
      wordId: reci3[0].id,
      text: "Sta znaci 'hallo'?",
      correctAnswer: "zdravo",
      options: ["zdravo", "hvala", "izvini", "laku noc"],
    },
  ]);

  console.log("Ubacujem napredak i pokusaje ucenika...");
  await db.insert(progress).values([
    { userId: ucenik.id, lessonId: lekcija1.id, completed: true, bestScore: 85 },
  ]);

  await db.insert(wordProgress).values([
    { userId: ucenik.id, wordId: reci1[0].id, known: true },
    { userId: ucenik.id, wordId: reci1[1].id, known: true },
    { userId: ucenik.id, wordId: reci1[2].id, known: false },
  ]);

  await db.insert(attempts).values([
    { userId: ucenik.id, lessonId: lekcija1.id, type: "quiz", score: 85 },
    { userId: ucenik.id, lessonId: lekcija1.id, wordId: reci1[0].id, type: "pronunciation", score: 70, recognizedText: "helo" },
  ]);

  console.log("Gotovo.");
  console.log("Author:  admin@platforma.rs / admin123");
  console.log("Ucenik:  ucenik@platforma.rs / ucenik123");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed nije prosao:", err);
  process.exit(1);
});
