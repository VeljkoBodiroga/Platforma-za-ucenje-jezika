import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
/* ---------- enumovi ---------- */

// Autor i admin su spojeni u jednu rolu: author menja sav sadrzaj.
export const roleEnum = pgEnum("role", ["learner", "author"]);

// Tip pokusaja: kviz ili vezba izgovora.
export const attemptTypeEnum = pgEnum("attempt_type", ["quiz", "pronunciation"]);

// Tip pitanja u nivou: dopunjavanje, povezivanje, audio, izgovor.
export const questionTypeEnum = pgEnum("question_type", [
  "fill",
  "match",
  "audio",
  "pronounce",
]);

/* ---------- languages ---------- */

export const languages = pgTable("languages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 80 }).notNull(),
  code: varchar("code", { length: 8 }).notNull().unique(),
});

/* ---------- users ---------- */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("learner"),
  // jezik koji korisnik uci (F8) - moze biti null dok ne izabere
  languageId: uuid("language_id").references(() => languages.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ---------- lessons ---------- */

export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    languageId: uuid("language_id")
      .notNull()
      .references(() => languages.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    title: varchar("title", { length: 160 }).notNull(),
    description: text("description"),
    level: varchar("level", { length: 20 }).notNull().default("beginner"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("lessons_language_idx").on(t.languageId),
    index("lessons_author_idx").on(t.authorId),
  ],
);

/* ---------- levels ---------- */
// Svaka lekcija ima 5 nivoa, svaki nivo 10 pitanja.

export const levels = pgTable(
  "levels",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    title: varchar("title", { length: 80 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("levels_lesson_position_uq").on(t.lessonId, t.position),
    index("levels_lesson_idx").on(t.lessonId),
  ],
);

/* ---------- words ---------- */

export const words = pgTable(
  "words",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    term: varchar("term", { length: 120 }).notNull(),
    translation: varchar("translation", { length: 160 }).notNull(),
    audioUrl: text("audio_url"),
  },
  (t) => [index("words_lesson_idx").on(t.lessonId)],
);

/* ---------- questions ---------- */

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    levelId: uuid("level_id").references(() => levels.id, { onDelete: "cascade" }),
    wordId: uuid("word_id").references(() => words.id, { onDelete: "set null" }),
    type: questionTypeEnum("type").notNull().default("fill"),
    text: text("text").notNull(),
    correctAnswer: varchar("correct_answer", { length: 160 }).notNull(),
    options: jsonb("options").$type<string[]>().notNull().default([]),
    // zavisi od tipa: parovi za povezivanje, recenica i delovi za audio
    data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
    position: integer("position").notNull().default(0),
  },
  (t) => [
    index("questions_lesson_idx").on(t.lessonId),
    index("questions_level_idx").on(t.levelId),
    index("questions_word_idx").on(t.wordId),
  ],
);

/* ---------- attempts ---------- */
// score je PROCENAT tacnosti, 0-100 (F7).

export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    // za vezbu izgovora - koja rec je vezbana (F5)
    wordId: uuid("word_id").references(() => words.id, { onDelete: "set null" }),
    type: attemptTypeEnum("type").notNull(),
    score: integer("score").notNull().default(0),

    recognizedText: text("recognized_text"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("attempts_user_idx").on(t.userId),
    index("attempts_lesson_idx").on(t.lessonId),
  ],
);

/* ---------- level results ---------- */
// Najbolji procenat po nivou; cuva se samo bolji rezultat.

export const levelResults = pgTable(
  "level_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    levelId: uuid("level_id")
      .notNull()
      .references(() => levels.id, { onDelete: "cascade" }),
    bestScore: integer("best_score").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("level_results_user_level_uq").on(t.userId, t.levelId),
    index("level_results_user_idx").on(t.userId),
  ],
);

/* ---------- progress ---------- */

export const progress = pgTable(
  "progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completed: boolean("completed").notNull().default(false),
    bestScore: integer("best_score").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("progress_user_lesson_unique").on(t.userId, t.lessonId)],
);

/* ---------- word_progress ---------- */
// Kartice "znam / ne znam" po reci (F6).

export const wordProgress = pgTable(
  "word_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    wordId: uuid("word_id")
      .notNull()
      .references(() => words.id, { onDelete: "cascade" }),
    known: boolean("known").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("word_progress_user_word_unique").on(t.userId, t.wordId)],
);

/* ---------- relacije (za db.query.*) ---------- */

export const usersRelations = relations(users, ({ one, many }) => ({
  language: one(languages, {
    fields: [users.languageId],
    references: [languages.id],
  }),
  lessons: many(lessons),
  attempts: many(attempts),
  progress: many(progress),
  wordProgress: many(wordProgress),
  levelResults: many(levelResults),
}));

export const languagesRelations = relations(languages, ({ many }) => ({
  lessons: many(lessons),
  users: many(users),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  language: one(languages, {
    fields: [lessons.languageId],
    references: [languages.id],
  }),
  author: one(users, {
    fields: [lessons.authorId],
    references: [users.id],
  }),
  words: many(words),
  questions: many(questions),
  levels: many(levels),
  attempts: many(attempts),
  progress: many(progress),
}));

export const levelsRelations = relations(levels, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [levels.lessonId],
    references: [lessons.id],
  }),
  questions: many(questions),
  results: many(levelResults),
}));

export const wordsRelations = relations(words, ({ one, many }) => ({
  lesson: one(lessons, {
    fields: [words.lessonId],
    references: [lessons.id],
  }),
  questions: many(questions),
  attempts: many(attempts),
  wordProgress: many(wordProgress),
}));

export const questionsRelations = relations(questions, ({ one }) => ({
  lesson: one(lessons, {
    fields: [questions.lessonId],
    references: [lessons.id],
  }),
  level: one(levels, {
    fields: [questions.levelId],
    references: [levels.id],
  }),
  word: one(words, {
    fields: [questions.wordId],
    references: [words.id],
  }),
}));

export const attemptsRelations = relations(attempts, ({ one }) => ({
  user: one(users, {
    fields: [attempts.userId],
    references: [users.id],
  }),
  lesson: one(lessons, {
    fields: [attempts.lessonId],
    references: [lessons.id],
  }),
  word: one(words, {
    fields: [attempts.wordId],
    references: [words.id],
  }),
}));

export const levelResultsRelations = relations(levelResults, ({ one }) => ({
  user: one(users, {
    fields: [levelResults.userId],
    references: [users.id],
  }),
  level: one(levels, {
    fields: [levelResults.levelId],
    references: [levels.id],
  }),
}));

export const progressRelations = relations(progress, ({ one }) => ({
  user: one(users, {
    fields: [progress.userId],
    references: [users.id],
  }),
  lesson: one(lessons, {
    fields: [progress.lessonId],
    references: [lessons.id],
  }),
}));

export const wordProgressRelations = relations(wordProgress, ({ one }) => ({
  user: one(users, {
    fields: [wordProgress.userId],
    references: [users.id],
  }),
  word: one(words, {
    fields: [wordProgress.wordId],
    references: [words.id],
  }),
}));
