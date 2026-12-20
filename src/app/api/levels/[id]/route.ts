import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { levelResults, levels, lessons, questions } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import type { QuestionData, QuestionType, QuizQuestion } from "@/lib/quiz";



export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const [level] = await db
    .select({
      id: levels.id,
      position: levels.position,
      title: levels.title,
      lessonId: levels.lessonId,
    })
    .from(levels)
    .where(eq(levels.id, id));

  if (!level) {
    return NextResponse.json({ error: "Nivo ne postoji" }, { status: 404 });
  }

  const rows = await db
    .select({
      id: questions.id,
      type: questions.type,
      text: questions.text,
      correctAnswer: questions.correctAnswer,
      options: questions.options,
      data: questions.data,
    })
    .from(questions)
    .where(eq(questions.levelId, id))
    .orderBy(asc(questions.position));

  const payload: QuizQuestion[] = rows.map((row) => ({
    id: row.id,
    type: row.type as QuestionType,
    text: row.text,
    correctAnswer: row.correctAnswer,
    options: (row.options ?? []) as string[],
    data: (row.data ?? {}) as QuestionData,
  }));

  return NextResponse.json({ level, questions: payload });
}

type Body = {
  title?: unknown;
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
    return NextResponse.json({ error: "Samo autor moze da menja nivoe" }, { status: 403 });
  }

  const [nivo] = await db
    .select({ id: levels.id, lessonId: levels.lessonId, autorId: lessons.authorId })
    .from(levels)
    .innerJoin(lessons, eq(lessons.id, levels.lessonId))
    .where(eq(levels.id, id));

  if (!nivo) {
    return NextResponse.json({ error: "Nivo ne postoji" }, { status: 404 });
  }
  if (nivo.autorId !== user.id) {
    return NextResponse.json(
      { error: "Samo autor koji je napravio lekciju moze da menja njene nivoe" },
      { status: 403 },
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Neispravan zahtev" }, { status: 400 });
  }

  if (typeof body?.title !== "string") {
    return NextResponse.json({ error: "Nedostaje naziv nivoa" }, { status: 400 });
  }
  const title = body.title.trim();
  if (title.length < 2) {
    return NextResponse.json(
      { error: "Naziv nivoa mora imati bar 2 znaka." },
      { status: 400 },
    );
  }
  if (title.length > 80) {
    return NextResponse.json(
      { error: "Naziv nivoa moze imati najvise 80 znakova." },
      { status: 400 },
    );
  }

  const [azuriran] = await db
    .update(levels)
    .set({ title })
    .where(eq(levels.id, id))
    .returning({
      id: levels.id,
      lessonId: levels.lessonId,
      position: levels.position,
      title: levels.title,
    });

  revalidatePath("/author/lessons/" + nivo.lessonId);
  revalidatePath("/author/lessons/" + nivo.lessonId + "/levels/" + id);
  revalidatePath("/lessons/" + nivo.lessonId);
  revalidatePath("/lessons/" + nivo.lessonId + "/levels/" + id);

  return NextResponse.json({ level: azuriran });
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
    return NextResponse.json({ error: "Samo autor moze da brise nivoe" }, { status: 403 });
  }

  const [nivo] = await db
    .select({ id: levels.id, lessonId: levels.lessonId, autorId: lessons.authorId })
    .from(levels)
    .innerJoin(lessons, eq(lessons.id, levels.lessonId))
    .where(eq(levels.id, id));

  if (!nivo) {
    return NextResponse.json({ error: "Nivo ne postoji" }, { status: 404 });
  }
  if (nivo.autorId !== user.id) {
    return NextResponse.json(
      { error: "Samo autor koji je napravio lekciju moze da brise njene nivoe" },
      { status: 403 },
    );
  }

  await db.transaction(async (tx) => {
    await tx.delete(levelResults).where(eq(levelResults.levelId, id));
    await tx.delete(questions).where(eq(questions.levelId, id));
    await tx.delete(levels).where(eq(levels.id, id));

    // pozicije moraju ostati 1..n bez rupa
    const ostali = await tx
      .select({ id: levels.id, position: levels.position })
      .from(levels)
      .where(eq(levels.lessonId, nivo.lessonId))
      .orderBy(asc(levels.position));

    for (let i = 0; i < ostali.length; i += 1) {
      const novaPozicija = i + 1;
      if (ostali[i].position !== novaPozicija) {
        await tx
          .update(levels)
          .set({ position: novaPozicija })
          .where(eq(levels.id, ostali[i].id));
      }
    }
  });

  revalidatePath("/author");
  revalidatePath("/author/lessons/" + nivo.lessonId);
  revalidatePath("/lessons/" + nivo.lessonId);

  return NextResponse.json({ ok: true, id, lessonId: nivo.lessonId });
}