// 캡처에서 읽은 상품. 화면·서버·테스트가 같이 쓰는 순수 함수와 타입
import { MALLS, type Mall } from "./types.ts";
import { guessCategory, isCategory, type Category } from "./category.ts";

export type CaptureItem = { name: string; price: number | null; mall: Mall; category: Category };

export type CaptureResult =
  | { ok: true; items: CaptureItem[] } // 1~5개
  | { ok: false; reason: "empty" | "limit" | "fail" | "too_big" };

/** base64를 풀었을 때 기준 */
export const MAX_IMAGE_BYTES = 3_000_000;

const MAX_ITEMS = 5;
const MAX_NAME = 60;
const MAX_PRICE = 100_000_000;

const cleanPrice = (v: unknown) => {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  const price = Math.round(v);
  return price > 0 && price < MAX_PRICE ? price : null;
};

/** 모델이 준 값은 믿지 않고 다시 다듬는다. 이름이 없는 상품은 버리고 최대 5개 */
export function cleanItems(raw: unknown): CaptureItem[] {
  if (!Array.isArray(raw)) return [];
  const items: CaptureItem[] = [];
  for (const entry of raw) {
    const { name, price, mall, category } = (entry ?? {}) as Record<string, unknown>;
    const title = typeof name === "string" ? name.trim().slice(0, MAX_NAME).trim() : "";
    if (!title) continue;
    items.push({
      name: title,
      price: cleanPrice(price),
      mall: (MALLS as readonly unknown[]).includes(mall) ? (mall as Mall) : "기타",
      category: isCategory(category) ? category : guessCategory(title),
    });
    if (items.length === MAX_ITEMS) break;
  }
  return items;
}
