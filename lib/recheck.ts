// 다시 판단하기(질문 1개)의 결과와 저장된 결과 화면의 내용을 만든다. 화면 없이 테스트할 수 있게 순수 함수로 둔다
import { chipsFor, highlightKeys, waitNote } from "./chips.ts";
import { formatPrice } from "./format.ts";
import { answerLabels, answersOf, hasSale, highlightOf, judge, waitReason } from "./legacy.ts";
import { isV2 } from "./saved.ts";
import type { SavedItem } from "./types.ts";
import type { Verdict } from "./verdict.ts";

export type RecheckAnswer = "dropped" | "same";
export type Card = { verdict: Verdict; reason: string; chips: string[]; highlight: boolean[]; note?: string };

/** 목표가가 있는 기다려요이고 저장된 답이 온전하면 질문 1개로 다시 판단한다. 그 밖에는 질문 5개로 판단한다 */
export const recheckable = (item: SavedItem): item is SavedItem & { targetPrice: number } =>
  item.verdict === "wait" && typeof item.targetPrice === "number" && (isV2(item) || answersOf(item) !== null);

/** 저장된 결과를 볼 수 있는 상품인지 (새 상품은 답·이유가 온전할 때, 예전 상품은 답이 온전할 때) */
export const viewable = (item: SavedItem) => isV2(item) || answersOf(item) !== null;

const droppedReason = (target: number) => `목표가 ${formatPrice(target)}보다 싸졌어요`;

/** 결과 카드에 보여줄 내용 */
export function recheckCard(item: SavedItem & { targetPrice: number }, answer: RecheckAnswer): Card {
  if (isV2(item)) {
    const chips = chipsFor(item.category, item.answers, item.name);
    if (answer === "dropped") {
      // 새 칩 5개 뒤에 "내려갔어요"를 붙이고, 강조는 그 칩 하나
      return { verdict: "지금 사요", reason: droppedReason(item.targetPrice), chips: [...chips, "목표가 이하로 내려갔어요"], highlight: [...chips.map(() => false), true] };
    }
    return { verdict: "기다려요", reason: item.reason, chips, highlight: highlightKeys(item.keys), note: waitNote(item.targetPrice) };
  }
  const answers = answersOf(item)!;
  if (answer === "dropped") {
    return {
      verdict: "지금 사요",
      reason: droppedReason(item.targetPrice),
      // 가격 칩 자리를 "내려갔어요"로 바꿔 맨 뒤에 둔다. 강조는 그 칩 하나
      chips: [...answerLabels(answers, hasSale(item)).filter((_, i) => i !== 2), "목표가 이하로 내려갔어요"],
      highlight: hasSale(item) ? [false, false, false, true] : [false, false, true],
    };
  }
  return { verdict: "기다려요", ...waitReason(answers), chips: answerLabels(answers, hasSale(item)), note: waitNote(item.targetPrice) };
}

/** 다시 판단 뒤에 저장할 값. 내려갔어요는 지금 사요로 바꾸고, 그대로예요는 목표가를 두고 시각만 갱신한다 */
export function recheckSaved(item: SavedItem & { targetPrice: number }, answer: RecheckAnswer, now: number): SavedItem {
  return answer === "dropped"
    ? { ...item, verdict: "buy", decidedAt: now, droppedBelowTarget: true }
    : { ...item, decidedAt: now };
}

/** 저장된 상품의 결과 화면 내용. 새 상품은 저장된 이유를 그대로, 예전 상품은 예전 규칙으로 보여준다 */
export function savedCard(item: SavedItem): Card | null {
  if (!viewable(item)) return null;
  if (item.verdict === "buy" && item.droppedBelowTarget && typeof item.targetPrice === "number") {
    return recheckCard({ ...item, targetPrice: item.targetPrice }, "dropped");
  }
  if (isV2(item)) {
    return {
      verdict: item.verdict === "buy" ? "지금 사요" : "기다려요",
      reason: item.reason,
      chips: chipsFor(item.category, item.answers, item.name),
      highlight: highlightKeys(item.keys),
      note: item.verdict === "wait" && item.targetPrice !== undefined ? waitNote(item.targetPrice) : undefined,
    };
  }
  const answers = answersOf(item)!;
  const chips = answerLabels(answers, hasSale(item));
  if (item.verdict === "wait") {
    // 저장한 결론을 그대로 보여준다. 규칙이 바뀌어도 목록과 결과 화면이 어긋나지 않는다
    return { verdict: "기다려요", ...waitReason(answers), chips, note: item.targetPrice !== undefined ? waitNote(item.targetPrice) : undefined };
  }
  const { verdict, reason, keys } = judge(answers);
  return { verdict, reason, chips, highlight: highlightOf(keys), note: undefined };
}
