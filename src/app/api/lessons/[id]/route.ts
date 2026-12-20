import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  attempts,
  lessons,
  levels,
  progress,
  questions,
  levelResults,
  wordProgress,
  words,
} from "@/db/schema";
import { getSessionUser } from "@/lib/session";


const NIVOI_LEKCIJE = ["beginner", "intermediate", "advanced"];

type Body = {
  title?: unknown;
  description?: unknown;
  level?: unknown;
};


export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Moras biti prijavljen" }, { status: 401 });
  }
  if (user.role !== "author") {
    return NextResponse.json({ error: "Samo autor moze da menja lekcije" }, { status: 403 });
  }

  const [lekcija] = await db
    .select({ id: lessons.id, authorId: lessons.authorId })
    .from(lessons)
    .where(eq(lessons.id, id));

  if (!lekcija) {
    return NextResponse.json({ error: "Lekcija ne postoji" }, { status: 404 });
  }
  if (lekcija.authorId !== user.id) {
    return NextResponse.json(
      { error: "Samo autor koji je napravio lekciju moze da je menja" },
      { status: 403 },
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Neispravan zahtev" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Neispravan zahtev" }, { status: 400 });
  }

  const izmene: {
    title?: string;
    description?: string | null;
    level?: string;
  } = {};

  if (body.title !== undefined) {
    if (typeof body.title !== "string") {
      return NextResponse.json({ error: "Neispravan zahtev" }, { status: 400 });
    }
    const title = body.title.trim();
    if (title.length < 3) {
      return NextResponse.json(
        { error: "Naziv lekcije mora imati bar 3 znaka." },
        { status: 400 },
      );
    }
    if (title.length > 160) {
      return NextResponse.json(
        { error: "Naziv lekcije moze imati najvise 160 znakova." },
        { status: 400 },
      );
    }
    izmene.title = title;
  }

  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== "string") {
      return NextResponse.json({ error: "Neispravan zahtev" }, { status: 400 });
    }
    const opis = (body.description ?? "").trim();
    izmene.description = opis.length > 0 ? opis : null;
  }

  if (body.level !== undefined) {
    if (typeof body.level !== "string" || !NIVOI_LEKCIJE.includes(body.level.trim())) {
         return NextResponse.json({ error: "Izaberi nivo lekcije." }, { status: 400 });
    }
    izmene.level = body.level.trim();
  }

  if (Object.keys(izmene).length === 0) {
    return NextResponse.json(
      { error: "Nema sta da se izmeni. Posalji title, description ili level." },
      { status: 400 },
    );
  }

  const [azurirana] = await db
    .update(lessons)
    .set(izmene)
    .where(eq(lessons.id, id))
    .returning({
      id: lessons.id,
      languageId: lessons.languageId,
      authorId: lessons.authorId,
      title: lessons.title,
      description: lessons.description,
      level: lessons.level,
    });

  revalidatePath("/author");
  revalidatePath("/author/lessons/" + id);
  revalidatePath("/lessons");
  revalidatePath("/lessons/" + id);

  return NextResponse.json({ lesson: azurirana });
}


export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Moras biti prijavljen" }, { status: 401 });
  }
  if (user.role !== "author") {
    return NextResponse.json({ error: "Samo autor moze da brise lekcije" }, { status: 403 });
  }

  const [lekcija] = await db
    .select({ id: lessons.id, authorId: lessons.authorId })
    .from(lessons)
    .where(eq(lessons.id, id));

  if (!lekcija) {
    return NextResponse.json({ error: "Lekcija ne postoji" }, { status: 404 });
  }
  if (lekcija.authorId !== user.id) {
    return NextResponse.json(
      { error: "Samo autor koji je napravio lekciju moze da je obrise" },
      { status: 403 },
    );
  }

  await db.transaction(async (tx) => {
    const nivoi = await tx
      .select({ id: levels.id })
      .from(levels)
      .where(eq(levels.lessonId, id));

    if (nivoi.length > 0) {
      await tx.delete(levelResults).where(
        inArray(
          levelResults.levelId,
          nivoi.map((nivo) => nivo.id),
        ),
      );
    }

    const reci = await tx
      .select({ id: words.id })
      .from(words)
      .where(eq(words.lessonId, id));

    if (reci.length > 0) {
      await tx.delete(wordProgress).where(
        inArray(
          wordProgress.wordId,
          reci.map((rec) => rec.id),
        ),
      );
    }

    await tx.delete(questions).where(eq(questions.lessonId, id));
    await tx.delete(attempts).where(eq(attempts.lessonId, id));
    await tx.delete(progress).where(eq(progress.lessonId, id));
    await tx.delete(levels).where(eq(levels.lessonId, id));
    await tx.delete(words).where(eq(words.lessonId, id));
    await tx.delete(lessons).where(eq(lessons.id, id));
  });

  revalidatePath("/author");
  revalidatePath("/lessons");
  revalidatePath("/results");

  return NextResponse.json({ ok: true, id });
}