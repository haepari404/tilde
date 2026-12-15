// 다시 판단하기(질문 1개)의 결과를 만든다. 화면 없이 테스트할 수 있게 순수 함수로 둔다
import { answerLabels, highlightOf, SALE_TIP, waitNote } from "./chips.ts";
import { formatPrice } from "./format.ts";
import { answersOf, hasSale } from "./saved.ts";
import type { Answers, SavedItem } from "./types.ts";
import { judge, type Verdict } from "./verdict.ts";

export type RecheckAnswer = "dropped" | "same";
export type Card = { verdict: Verdict; reason: string; chips: string[]; highlight: boolean[]; note?: string; tip?: string };

/** 목표가가 있는 기다려요이고 저장된 답이 온전하면 질문 1개로 다시 판단한다. 그 밖에는 질문 4개로 판단한다 */
export const recheckable = (item: SavedItem): item is SavedItem & { targetPrice: number } =>
  item.verdict === "wait" && typeof item.targetPrice === "number" && answersOf(item) !== null;

/**
 * "기다려요"로 저장한 상품의 이유 문장. 예전 규칙에서 저장한 상품(이번 주 + 없어요 + 좀 비싸요)은
 * 지금 규칙으로는 "지금 사요"라서, 저장한 결론에 맞는 예전 문장을 보여준다
 */
const waitReason = (answers: Answers) => {
  const { verdict, reason, keys } = judge(answers);
  if (verdict === "기다려요") return { reason, highlight: highlightOf(keys) };
  // 언젠가 + 없어요 + 괜찮아요는 예전에 "기다려요"였다 (지금은 4번째 답에 따라 "지금 사요")
  if (answers.when === "언젠가") return { reason: "필요해서보다 눈에 밟혀서라면, 며칠 두면 마음이 정리돼요", highlight: highlightOf(["when"]) };
  return { reason: "쓸 데는 분명하지만 가격이 걸려요. 목표가까지 기다려 봐요", highlight: highlightOf(["price"]) };
};

/** 결과 카드에 보여줄 내용 */
export function recheckCard(item: SavedItem & { targetPrice: number }, answer: RecheckAnswer): Card {
  const answers = answersOf(item)!;
  if (answer === "dropped") {
    return {
      verdict: "지금 사요",
      reason: `목표가 ${formatPrice(item.targetPrice)}보다 싸졌어요`,
      // 가격 칩 자리를 "내려갔어요"로 바꿔 맨 뒤에 둔다. 강조는 그 칩 하나
      chips: [...answerLabels(answers, hasSale(item)).filter((_, i) => i !== 2), "목표가 이하로 내려갔어요"],
      highlight: hasSale(item) ? [false, false, false, true] : [false, false, true],
    };
  }
  return { verdict: "기다려요", ...waitReason(answers), chips: answerLabels(answers, hasSale(item)), note: waitNote(item.targetPrice), tip: SALE_TIP };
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
  const chips = answerLabels(answers, hasSale(item));
  if (item.verdict === "wait") {
    // 저장한 결론을 그대로 보여준다. 규칙이 바뀌어도 목록과 결과 화면이 어긋나지 않는다
    return {
      verdict: "기다려요",
      ...waitReason(answers),
      chips,
      note: item.targetPrice !== undefined ? waitNote(item.targetPrice) : undefined,
      tip: SALE_TIP,
    };
  }
  const { verdict, reason, keys } = judge(answers);
  return { verdict, reason, chips, highlight: highlightOf(keys), note: undefined };
}
