// ============================================================
// PUTANJA U PROJEKTU: src/lib/quiz.ts
// ============================================================
// Zajednicka logika za proveru odgovora. Koriste je i klijent (povratna informacija
// posle svakog pitanja) i server (konacni procenat koji se cuva u level_results).



export type QuestionType = "fill" | "match" | "audio" | "pronounce";


const NUM_WORDS: Record<string,string> = { "0":"zero","1":"one","2":"two","3":"three",
  "4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten",
  "11":"eleven","12":"twelve" };




export type Pair = { left: string; right: string };

export type QuestionData = {
  pairs?: Pair[];
  sentence?: string;
  tokens?: string[];
};

export type QuizQuestion = {
  id: string;
  type: QuestionType;
  text: string;
  correctAnswer: string;
  options: string[];
  data: QuestionData;
};

export type AnswerValue = string | string[] | null;

export const PASS_PERCENT = 75;

// mala slova, bez dijakritika, bez interpunkcije, bez viska razmaka
export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[’']/g, "")
    .replace(/\b(\d{1,2}):00\b/g, "$1 oclock")
    .replace(/\b(\d{1,2}):(\d{2})\b/g, "$1 $2")
    .replace(/o\s*clock/g, "oclock")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => NUM_WORDS[w] ?? w)
    .join(" ")
    .trim();
}

function toWords(value: string): string[] {
  const normalized = normalize(value);
  return normalized.length > 0 ? normalized.split(" ") : [];
}

// za izgovor: prihvatamo i ako je prepoznato skoro sve (govor retko vrati bas isto)
export function similarity(expected: string, given: string): number {
  const expectedWords = toWords(expected);
  const givenWords = toWords(given);
  if (expectedWords.length === 0 || givenWords.length === 0) return 0;

  const used = givenWords.map(() => false);
  let matched = 0;
  for (const word of expectedWords) {
    const index = givenWords.findIndex((candidate, i) => !used[i] && candidate === word);
    if (index >= 0) {
      used[index] = true;
      matched += 1;
    }
  }
  return matched / expectedWords.length;
}

export function expectedAnswer(question: QuizQuestion): string {
  if (question.type === "audio" || question.type === "pronounce") {
    return question.data.sentence ?? question.correctAnswer;
  }
  if (question.type === "match") {
    return (question.data.pairs ?? [])
      .map((pair) => `${pair.left} = ${pair.right}`)
      .join(", ");
  }
  return question.correctAnswer;
}

export function isCorrect(question: QuizQuestion, value: AnswerValue): boolean {
  if (value === null) return false;

  if (question.type === "match") {
    const pairs = question.data.pairs ?? [];
    const chosen = Array.isArray(value) ? value : [];
    if (pairs.length === 0 || chosen.length !== pairs.length) return false;
    return pairs.every((pair, i) => normalize(chosen[i] ?? "") === normalize(pair.right));
  }

  if (question.type === "audio") {
    // klijent salje redne brojeve izabranih reci (da bi se ista rec mogla ponoviti)
    const tokens = question.data.tokens ?? (question.data.sentence ?? "").split(" ");
    const given = Array.isArray(value)
      ? value.map((index) => tokens[Number(index)] ?? "").join(" ")
      : value;
    if (given.trim().length === 0) return false;
    return normalize(given) === normalize(expectedAnswer(question));
  }

  const given = Array.isArray(value) ? value.join(" ") : value;
  if (given.trim().length === 0) return false;

  if (question.type === "pronounce") {
    return similarity(expectedAnswer(question), given) >= 0.8;
  }

  return normalize(given) === normalize(expectedAnswer(question));
}

export type GradeResult = {
  questionId: string;
  correct: boolean;
  correctAnswer: string;
};

export function gradeLevel(
  questions: QuizQuestion[],
  answers: { questionId: string; value: AnswerValue }[],
): { score: number; correctCount: number; total: number; results: GradeResult[] } {
  const byId = new Map(answers.map((answer) => [answer.questionId, answer.value]));

  const results: GradeResult[] = questions.map((question) => ({
    questionId: question.id,
    correct: isCorrect(question, byId.get(question.id) ?? null),
    correctAnswer: expectedAnswer(question),
  }));

  const total = questions.length;
  const correctCount = results.filter((result) => result.correct).length;
  const score = total === 0 ? 0 : Math.round((correctCount / total) * 100);

  return { score, correctCount, total, results };
}
