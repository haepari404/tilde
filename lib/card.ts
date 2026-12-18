// 저장한 상품의 결과 화면 내용. 화면 없이 테스트할 수 있게 순수 함수로 둔다
import { answerLabels, answersOf, hasSale, judge, waitReason } from "./legacy.ts";
import { isV3 } from "./saved.ts";
import { rowsFor, type Row } from "./score.ts";
import type { SavedItem } from "./types.ts";
import type { Verdict } from "./verdict.ts";

export type Card = { verdict: Verdict; reason: string; chips: string[]; rows?: Row[] };

export const VERDICT_OF = { buy: "지금 사요", wait: "기다려요", skip: "안 사도 돼요" } as const;

/** 저장한 결론을 그대로 보여 준다. 답이 온전하지 않으면 null (다시 판단해야 한다) */
export function savedCard(item: SavedItem): Card | null {
  const verdict = VERDICT_OF[item.verdict];
  // 저장한 문장이 있으면 그대로 (예전 질문 5개로 저장한 것 포함). 답이 지금 질문과 맞을 때만 펼쳐 보기
  if (item.reason) return { verdict, reason: item.reason, chips: item.chips ?? [], rows: isV3(item) ? rowsFor(item.category, item.answers, item.name) : undefined };
  const answers = answersOf(item);
  if (!answers) return null;
  const reason = item.verdict === "wait" ? waitReason(answers).reason : judge(answers).reason;
  return { verdict, reason, chips: answerLabels(answers, hasSale(item)).slice(0, 2) };
}
