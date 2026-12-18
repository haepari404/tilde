// 판정 규칙 (qset 3). AI 없이 규칙만. 화면에는 아직 연결하지 않았다
import type { Category } from "./category.ts";
import { questionsFor, type Code } from "./questions.ts";
import type { SavedVerdict } from "./types.ts";
import { VERDICT_LABEL } from "./verdict.ts";
import { VERDICT_OF } from "./card.ts";

export type Answers3 = { q1: Code; q2: Code; q3: Code; q4: Code };
export type Lean = "사는 쪽" | "보통" | "쉬어 가는 쪽";
export type Judged3 = {
  verdict: SavedVerdict;
  label: string;
  reason: string;
  chips: [string, string];
  rows: { topic: string; answerLabel: string; lean: Lean }[];
};

const LEAN: Record<Code, Lean> = { "1": "사는 쪽", "2": "보통", "3": "쉬어 가는 쪽" };

/** q1~q4는 questionsFor 순서 (당장 손이 갈 자리, 겹침, 예산, 품절). name은 패션의 옷/신발/가방 문구에만 쓴다 */
export function judge3(category: Category, answers: Answers3, name?: string): Judged3 {
  const codes = [answers.q1, answers.q2, answers.q3, answers.q4];
  const threes = codes.filter((c) => c === "3").length;
  const twos = codes.filter((c) => c === "2").length;
  const nonBudgetThrees = [answers.q1, answers.q2, answers.q4].filter((c) => c === "3").length;

  const verdict: SavedVerdict =
    (answers.q3 === "3" && nonBudgetThrees >= 1) || nonBudgetThrees >= 2 ? "skip" : threes === 0 && twos <= 2 ? "buy" : "wait";

  const questions = questionsFor(category, name);
  const picked = questions.map((q, i) => q.options.find((o) => o.code === codes[i])!);

  // 이유는 조각 2개: Q1·Q2 중 더 부정적인 쪽(같으면 Q1) + 예산이 빡빡하면 Q3, 아니면 Q4
  const first = picked[answers.q2 > answers.q1 ? 1 : 0];
  const second = picked[answers.q3 === "3" ? 2 : 3];

  return {
    verdict,
    label: VERDICT_LABEL[VERDICT_OF[verdict]],
    reason: `${first.piece} ${second.piece}`,
    chips: [first.chip, second.chip],
    rows: questions.map((q, i) => ({ topic: q.topic, answerLabel: picked[i].label, lean: LEAN[codes[i]] })),
  };
}
