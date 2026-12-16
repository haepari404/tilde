// 점수표 판정. 질문 5개의 점수를 더해 지금 사요 / 기다려요 / 안 사도 돼요를 정한다
import { verbFor, type Category } from "./category.ts";
import { BUDGET, FIRST_LOOK_TAIL, freqOf, HAVE, mindFrags, OVER_BUDGET_TAIL, UNDECIDED_WAIT, valueFrag, whenFrags, type Frag } from "./reasons.ts";
import { questionsFor, type QuestionKey } from "./questions.ts";
import type { AnswersV2 } from "./types.ts";
import type { Verdict } from "./verdict.ts";

/** 질문 순서. 점수가 같을 때는 앞선 질문의 관점을 고른다 */
export const KEY_ORDER: readonly QuestionKey[] = ["when", "have", "use", "mind", "budget"];

export type Judged = {
  verdict: Verdict;
  score: number;
  reason: string;
  /** 문장에 쓰인 관점(1~2개). 결과 카드에서 이 칩을 강조한다 */
  keys: QuestionKey[];
  topKey: QuestionKey;
  /** 가격 ÷ 사용 횟수로 정한 값어치 점수 (−1~2) */
  valueScore: number;
};

/** 모든 질문에 이 카테고리의 올바른 code가 있는지 */
export const isAnswersV2 = (category: Category, answers: unknown): answers is AnswersV2 => {
  const a = answers as Partial<Record<string, unknown>> | null | undefined;
  return !!a && questionsFor(category).every((q) => q.options.some((o) => o.code === a[q.key]));
};

/** 사용 한 번당 값(가격 ÷ 예상 사용 횟수)으로 값어치를 정한다. 이 값은 점수 계산에만 쓰고 화면에는 보이지 않는다 */
export const valueScoreOf = (price: number, uses: number) => {
  const perUse = price / uses;
  return perUse <= 1_000 ? 2 : perUse <= 5_000 ? 1 : perUse <= 20_000 ? 0 : -1;
};

/** 관점별 점수 (질문 순서) */
export function perspectiveScores(category: Category, price: number, a: AnswersV2): Record<QuestionKey, number> {
  const [, , , mind] = questionsFor(category);
  const pick = (i: number, key: QuestionKey) => questionsFor(category)[i].options.find((o) => o.code === a[key])!;
  const mindOption = mind.options.find((o) => o.code === a.mind)!;
  return {
    when: pick(0, "when").points!,
    have: pick(1, "have").points!,
    use: valueScoreOf(price, pick(2, "use").uses!),
    mind: a.when === "none" && mindOption.pointsIfNoDate !== undefined ? mindOption.pointsIfNoDate : mindOption.points!,
    budget: pick(4, "budget").points!,
  };
}

/** 한 관점의 문장 조각. 0점이면 없다 */
function fragOf(key: QuestionKey, category: Category, a: AnswersV2, points: number, v: string): Frag | null {
  if (points === 0) return null;
  switch (key) {
    case "when":
      return whenFrags(v)[a.when];
    case "have":
      return HAVE[category][a.have];
    case "use":
      return valueFrag(points, freqOf(category, a.use));
    case "mind":
      return a.mind === "weeks" && points < 0 ? mindFrags(v).weeksNoDate : mindFrags(v)[a.mind];
    case "budget":
      return BUDGET[a.budget];
  }
}

const BUY = 3;
const SKIP = -1;

export function judge2(category: Category, price: number, a: AnswersV2, name?: string): Judged {
  const v = verbFor(category, name);
  const points = perspectiveScores(category, price, a);
  const score = KEY_ORDER.reduce((sum, k) => sum + points[k], 0);
  const valueScore = points.use;

  // 가장 큰 +, 가장 큰 − 관점. 같으면 질문 순서가 앞인 것, 0점은 고르지 않는다
  let pos: QuestionKey | null = null;
  let neg: QuestionKey | null = null;
  for (const k of KEY_ORDER) {
    if (points[k] > 0 && (pos === null || points[k] > points[pos])) pos = k;
    if (points[k] < 0 && (neg === null || points[k] < points[neg])) neg = k;
  }
  const frag = (k: QuestionKey) => fragOf(k, category, a, points[k], v)!;
  const done = (verdict: Verdict, reason: string, keys: QuestionKey[], topKey: QuestionKey): Judged => ({ verdict, score, reason, keys, topKey, valueScore });

  if (score >= BUY) {
    // 예외는 "지금 사요"만 막는다. 둘 다 걸리면 예산(a)을 이유로 쓴다
    if (a.budget === "over") return done("기다려요", `${frag(pos!).but}, ${OVER_BUDGET_TAIL}`, [pos!, "budget"], "budget");
    if (a.mind === "today" && a.when !== "now") return done("기다려요", `${frag(pos!).but}, ${FIRST_LOOK_TAIL}`, [pos!, "mind"], "mind");
    return neg
      ? done("지금 사요", `${frag(neg).but}, ${frag(pos!).so}`, [neg, pos!], pos!)
      : done("지금 사요", frag(pos!).so, [pos!], pos!);
  }
  if (score <= SKIP) {
    return pos
      ? done("안 사도 돼요", `${frag(pos).but}, ${frag(neg!).so}`, [pos, neg!], neg!)
      : done("안 사도 돼요", frag(neg!).so, [neg!], neg!);
  }
  if (neg) {
    return pos
      ? done("기다려요", `${frag(pos).but}, ${frag(neg).wait}`, [pos, neg], neg)
      : done("기다려요", frag(neg).wait!, [neg], neg);
  }
  return done("기다려요", UNDECIDED_WAIT, pos ? [pos] : [], pos ?? "when");
}
