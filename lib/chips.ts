import { verbFor, type Category } from "./category.ts";
import { formatPrice } from "./format.ts";
import { freqOf } from "./reasons.ts";
import { questionsFor, type QuestionKey } from "./questions.ts";
import type { AnswersV2 } from "./types.ts";

/** 결과 카드의 칩 5개 (질문 순서: 언제, 가진 것, 가격(사용 빈도), 마음, 예산). 내가 고른 답을 말로 풀어 쓴다 */
export function chipsFor(category: Category, a: AnswersV2, name?: string): string[] {
  const have = questionsFor(category)[1].options.find((o) => o.code === a.have)!.label;
  const v = verbFor(category, name);
  return [
    { now: `이번 주에 ${v} 거예요`, month: `한 달 안에 ${v} 거예요`, none: `${v} 날은 안 정했어요` }[a.when]!,
    have,
    `${freqOf(category, a.use)} 것 같아요`,
    { today: "오늘 처음 봤어요", days: "며칠째 고민 중이에요", weeks: "몇 주째 고민 중이에요" }[a.mind]!,
    { ok: "예산 여유 있어요", tight: "예산이 넉넉하진 않아요", over: "이번 달 예산은 다 썼어요" }[a.budget]!,
  ];
}

const ORDER: readonly QuestionKey[] = ["when", "have", "use", "mind", "budget"];

/** chipsFor와 같은 순서로, 판정 문장에 쓰인 관점의 칩에 true */
export const highlightKeys = (keys: readonly QuestionKey[] = []) => ORDER.map((k) => keys.includes(k));

/** 기다려요 결과의 설명 한 줄. 알림이나 자동 판정이 있는 것처럼 보이는 말은 쓰지 않는다 */
export const waitNote = (target: number) => `${formatPrice(target)} 이하로 내려가면 그때 사도 괜찮아요. 가격은 직접 확인해 주세요`;
