import type { SavedItem } from "./types.ts";

export const DUE_AFTER_MS = 48 * 60 * 60 * 1000;

/** 기다리는 중인 상품을 담은(또는 마지막으로 다시 판단한) 지 48시간이 지났으면 다시 물어볼 때 */
export const isDue = (item: Pick<SavedItem, "verdict" | "decidedAt">, now: number) =>
  item.verdict === "wait" && now - item.decidedAt >= DUE_AFTER_MS;
