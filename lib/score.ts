// 판정. 답 코드 1(긍정)=+1, 2(보통)=0, 3(부정)=-1로 세어 지금 사요 / 기다려요 / 안 사도 돼요를 정한다
import type { Category } from "./category.ts";
import { questionsFor, type Code, type Option, type QuestionKey } from "./questions.ts";
import type { Answers4 } from "./types.ts";
import type { Verdict } from "./verdict.ts";

export type Tone = 1 | 0 | -1;
const TONE: Record<Code, Tone> = { "1": 1, "2": 0, "3": -1 };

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
export type Row = { key: QuestionKey; topic: string; answer: string; tone: Tone };

export const isAnswers = (category: Category, answers: unknown): answers is Answers4 => {
  const a = answers as Partial<Record<string, unknown>> | null | undefined;
  return !!a && questionsFor(category).every((q) => q.options.some((o) => o.code === a[q.key]));
};

const picked = (category: Category, a: Answers4, name?: string) =>
  questionsFor(category, name).map((q) => ({ question: q, option: q.options.find((o) => o.code === a[q.key]) as Option }));

export const rowsFor = (category: Category, a: Answers4, name?: string): Row[] =>
  picked(category, a, name).map(({ question, option }) => ({ key: question.key, topic: question.topic, answer: option.label, tone: TONE[option.code] }));

const BUY = 2;
const SKIP = -2;

export function judge(category: Category, a: Answers4, name?: string): Judged {
  const all = picked(category, a, name);
  const of = (key: QuestionKey) => all.find((p) => p.question.key === key)!.option;
  const tone = (key: QuestionKey) => TONE[of(key).code];
  const score = KEY_ORDER.reduce((sum, key) => sum + tone(key), 0);
  // 예산이 빡빡하면 점수가 높아도 "지금 사요"는 아니다
  const verdict: Verdict = score >= BUY && tone("budget") >= 0 ? "지금 사요" : score <= SKIP ? "안 사도 돼요" : "기다려요";

  // 이유는 앞 조각(1·2번 중 하나) + 끝 조각(3·4번 중 하나). 지금 사요는 더 긍정인 답, 그 밖에는 더 부정인 답. 같으면 앞에 적은 것
  const pick = (a: QuestionKey, b: QuestionKey) => ((verdict === "지금 사요" ? tone(b) > tone(a) : tone(b) < tone(a)) ? b : a);
  const keys: [QuestionKey, QuestionKey] = [
    pick("when", "have"),
    verdict === "기다려요" ? pick("budget", "soldout") : pick("soldout", "budget"),
  ];

  const [first, second] = keys.map(of);
  const reason = `${first.piece} ${second.piece}`;
  // 가장 뚜렷한 쪽 (측정용)
  const topKey = keys[Math.abs(tone(keys[1])) > Math.abs(tone(keys[0])) ? 1 : 0];
  return { verdict, score, reason, keys, chips: [first.chip, second.chip], topKey };
}
