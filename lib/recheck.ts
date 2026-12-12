// 다시 판단하기(질문 1개)의 결과를 만든다. 화면 없이 테스트할 수 있게 순수 함수로 둔다
import { answerLabels, waitNote } from "./chips.ts";
import { formatPrice } from "./format.ts";
import { answersOf } from "./saved.ts";
import type { SavedItem } from "./types.ts";
import { judge, type Verdict } from "./verdict.ts";

export type RecheckAnswer = "dropped" | "same";
export type Card = { verdict: Verdict; reason: string; chips: string[]; note?: string };

/** 목표가가 있는 기다려요이고 저장된 답이 온전하면 질문 1개로 다시 판단한다. 그 밖에는 질문 3개로 판단한다 */
export const recheckable = (item: SavedItem): item is SavedItem & { targetPrice: number } =>
  item.verdict === "wait" && typeof item.targetPrice === "number" && answersOf(item) !== null;

/** 결과 카드에 보여줄 내용 */
export function recheckCard(item: SavedItem & { targetPrice: number }, answer: RecheckAnswer): Card {
  const answers = answersOf(item)!;
  if (answer === "dropped") {
    return {
      verdict: "지금 사요",
      reason: `목표가 ${formatPrice(item.targetPrice)}보다 싸졌어요`,
      chips: [...answerLabels(answers).slice(0, 2), "목표가 이하로 내려갔어요"],
    };
  }
  return { verdict: "기다려요", reason: judge(answers).reason, chips: answerLabels(answers), note: waitNote(item.targetPrice) };
}

/** 다시 판단 뒤에 저장할 값. 내려갔어요는 지금 사요로 바꾸고, 그대로예요는 목표가를 두고 시각만 갱신한다 */
export function recheckSaved(item: SavedItem & { targetPrice: number }, answer: RecheckAnswer, now: number): SavedItem {
  return answer === "dropped"
    ? { ...item, verdict: "buy", decidedAt: now, droppedBelowTarget: true }
    : { ...item, decidedAt: now };
}

/** 저장된 상품의 결과 화면 내용. "내려갔어요"로 바뀐 상품은 답으로 다시 계산하지 않고 그때의 문장을 보여준다 */
export function savedCard(item: SavedItem): Card | null {
  const answers = answersOf(item);
  if (!answers) return null;
  if (item.verdict === "buy" && item.droppedBelowTarget && typeof item.targetPrice === "number") {
    return recheckCard({ ...item, targetPrice: item.targetPrice }, "dropped");
  }
  const { verdict, reason } = judge(answers);
  return {
    verdict,
    reason,
    chips: answerLabels(answers),
    note: item.verdict === "wait" && item.targetPrice !== undefined ? waitNote(item.targetPrice) : undefined,
  };
}
