// 판정. 답 4개의 점수(+1 / 0 / -1)를 더해 지금 사요 / 기다려요 / 안 사도 돼요를 정한다
import type { Category } from "./category.ts";
import { questionsFor, type Option, type Points, type QuestionKey } from "./questions.ts";
import type { Answers4 } from "./types.ts";
import type { Verdict } from "./verdict.ts";

export const KEY_ORDER: readonly QuestionKey[] = ["when", "have", "budget", "soldout"];

export type Judged = {
  verdict: Verdict;
  score: number;
  reason: string;
  /** 카드의 칩과 이유 문장에 쓰인 질문 2개 */
  keys: [QuestionKey, QuestionKey];
  chips: [string, string];
  topKey: QuestionKey;
};

/** 결과의 "왜 이렇게 나왔는지" 한 줄 */
export type Row = { key: QuestionKey; tag: string; answer: string; points: Points };

export const isAnswers = (category: Category, answers: unknown): answers is Answers4 => {
  const a = answers as Partial<Record<string, unknown>> | null | undefined;
  return !!a && questionsFor(category).every((q) => q.options.some((o) => o.code === a[q.key]));
};

const picked = (category: Category, a: Answers4, name?: string) =>
  questionsFor(category, name).map((q) => ({ question: q, option: q.options.find((o) => o.code === a[q.key]) as Option }));

export const rowsFor = (category: Category, a: Answers4, name?: string): Row[] =>
  picked(category, a, name).map(({ question, option }) => ({ key: question.key, tag: question.tag, answer: option.label, points: option.points }));

const BUY = 2;
const SKIP = -2;

export function judge(category: Category, a: Answers4, name?: string): Judged {
  const all = picked(category, a, name);
  const of = (key: QuestionKey) => all.find((p) => p.question.key === key)!.option;
  const score = all.reduce((sum, p) => sum + p.option.points, 0);
  // 예산이 빡빡하면 점수가 높아도 "지금 사요"는 아니다
  const verdict: Verdict = score >= BUY && of("budget").points >= 0 ? "지금 사요" : score <= SKIP ? "안 사도 돼요" : "기다려요";

  const sorted = (order: QuestionKey[], direction: 1 | -1) => [...order].sort((x, y) => direction * (of(x).points - of(y).points));
  const keys: [QuestionKey, QuestionKey] =
    verdict === "지금 사요"
      ? ["when", sorted(["soldout", "have", "budget"], -1)[0]]
      : verdict === "기다려요"
        ? ["when", sorted(["budget", "have", "soldout"], 1)[0]]
        : (sorted(["when", "soldout", "have", "budget"], 1).slice(0, 2) as [QuestionKey, QuestionKey]);

  const [first, second] = keys.map(of);
  const reason = `${first.points * second.points < 0 ? first.but : first.and} ${second.end}.`;
  // 가장 뚜렷한 쪽 (측정용)
  const topKey = keys[Math.abs(of(keys[1]).points) > Math.abs(of(keys[0]).points) ? 1 : 0];
  return { verdict, score, reason, keys, chips: [first.chip, second.chip], topKey };
}
