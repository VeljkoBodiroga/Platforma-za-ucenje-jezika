// ============================================================
// PUTANJA U PROJEKTU: src/lib/author-actions.ts
// ============================================================
"use server";

// Server akcije autorovog toka: nova lekcija, novi nivo, cuvanje 10 pitanja.
// Forme ih zovu direktno (useActionState), bez fetch-a.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { languages, lessons, levels, questions } from "@/db/schema";
import { getAuthor } from "@/lib/author";
import { izJsona, napraviRedove, proveri } from "@/lib/pitanja";

export type StanjeForme = { greska?: string };

const NIVOI_LEKCIJE = ["beginner", "intermediate", "advanced"];

export async function napraviLekciju(
  _prethodno: StanjeForme,
  forma: FormData,
): Promise<StanjeForme> {
  const autor = await getAuthor();
  if (!autor) return { greska: "Samo autor moze da dodaje lekcije." };

  const title = String(forma.get("title") ?? "").trim();
  const description = String(forma.get("description") ?? "").trim();
  const level = String(forma.get("level") ?? "beginner").trim();
  const languageId = String(forma.get("languageId") ?? "").trim();

  if (title.length < 3) return { greska: "Naziv lekcije mora imati bar 3 znaka." };
  if (title.length > 160) return { greska: "Naziv lekcije moze imati najvise 160 znakova." };
  if (!NIVOI_LEKCIJE.includes(level)) return { greska: "Izaberi nivo lekcije." };
  if (!languageId) return { greska: "Izaberi jezik." };

  const [jezik] = await db
    .select({ id: languages.id })
    .from(languages)
    .where(eq(languages.id, languageId));

  if (!jezik) return { greska: "Izabrani jezik ne postoji u bazi." };

  const [lekcija] = await db
    .insert(lessons)
    .values({
      languageId: jezik.id,
      authorId: autor.id,
      title,
      description: description.length > 0 ? description : null,
      level,
    })
    .returning({ id: lessons.id });

  revalidatePath("/author");
  revalidatePath("/lessons");

  // prazna stranica nove lekcije, tu se dodaju nivoi
  redirect("/author/lessons/" + lekcija.id);
}

export async function napraviNivo(
  _prethodno: StanjeForme,
  forma: FormData,
): Promise<StanjeForme> {
  const autor = await getAuthor();
  if (!autor) return { greska: "Samo autor moze da dodaje nivoe." };

  const lessonId = String(forma.get("lessonId") ?? "").trim();
  const title = String(forma.get("title") ?? "").trim();

  if (!lessonId) return { greska: "Nedostaje lekcija." };
  if (title.length < 2) return { greska: "Naziv nivoa mora imati bar 2 znaka." };
  if (title.length > 80) return { greska: "Naziv nivoa moze imati najvise 80 znakova." };

  const [lekcija] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.id, lessonId));

  if (!lekcija) return { greska: "Lekcija ne postoji." };

  const [zadnji] = await db
    .select({ position: levels.position })
    .from(levels)
    .where(eq(levels.lessonId, lessonId))
    .orderBy(desc(levels.position))
    .limit(1);

  const position = (zadnji?.position ?? 0) + 1;

  const [nivo] = await db
    .insert(levels)
    .values({ lessonId, position, title })
    .returning({ id: levels.id });

  revalidatePath("/author/lessons/" + lessonId);
  revalidatePath("/lessons/" + lessonId);

  // odmah se otvara stranica za 10 pitanja tog nivoa
  redirect("/author/lessons/" + lessonId + "/levels/" + nivo.id);
}

export async function sacuvajPitanja(
  _prethodno: StanjeForme,
  forma: FormData,
): Promise<StanjeForme> {
  const autor = await getAuthor();
  if (!autor) return { greska: "Samo autor moze da menja pitanja." };

  const lessonId = String(forma.get("lessonId") ?? "").trim();
  const levelId = String(forma.get("levelId") ?? "").trim();
  const sirovo = String(forma.get("pitanja") ?? "");

  if (!lessonId || !levelId) return { greska: "Nedostaje lekcija ili nivo." };

  const sva = izJsona(sirovo);
  if (!sva) {
    return { greska: "Podaci o pitanjima nisu ispravni. Osvezi stranicu pa probaj ponovo." };
  }

  const greske = proveri(sva);
  if (greske.length > 0) {
    return { greska: greske.slice(0, 6).join(" ") };
  }

  // nivo mora pripadati bas ovoj lekciji
  const [nivo] = await db
    .select({ id: levels.id })
    .from(levels)
    .where(and(eq(levels.id, levelId), eq(levels.lessonId, lessonId)));

  if (!nivo) return { greska: "Nivo ne postoji u ovoj lekciji." };

  const redovi = napraviRedove(sva).map((red, indeks) => ({
    lessonId,
    levelId,
    type: red.type,
    text: red.text,
    correctAnswer: red.correctAnswer,
    options: red.options,
    data: red.data,
    position: indeks,
  }));

  // stara pitanja nivoa se brisu i upisuju nova, sve u jednoj transakciji
  await db.transaction(async (tx) => {
    await tx.delete(questions).where(eq(questions.levelId, levelId));
    await tx.insert(questions).values(redovi);
  });

  revalidatePath("/author/lessons/" + lessonId);
  revalidatePath("/author/lessons/" + lessonId + "/levels/" + levelId);
  revalidatePath("/lessons/" + lessonId);
  revalidatePath("/lessons/" + lessonId + "/levels/" + levelId);

  redirect("/author/lessons/" + lessonId + "/levels/" + levelId + "?sacuvano=1");
}