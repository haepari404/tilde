// 캡처에서 읽은 상품. 화면·서버·테스트가 같이 쓰는 순수 함수와 타입
import { MALLS, type Mall } from "./types.ts";
import { guessCategory, isCategory, type Category } from "./category.ts";

export type CaptureItem = { name: string; price: number | null; mall: Mall; category: Category };

export type CaptureResult =
  | { ok: true; items: CaptureItem[] } // 1~5개
  | { ok: false; reason: "empty" | "limit" | "fail" | "too_big" };

export type CaptureFailure = Extract<CaptureResult, { ok: false }>["reason"];

/** 읽지 못했을 때 직접 입력 화면에 보여 주는 안내 */
export const FALLBACK_TEXT: Record<CaptureFailure, string> = {
  empty: "캡처에서 상품을 못 찾았어요. 직접 입력해 주세요",
  limit: "오늘은 사진 읽기를 많이 써서 쉬는 중이에요. 직접 입력해 주세요",
  too_big: "사진이 너무 커요. 다른 캡처를 고르거나 직접 입력해 주세요",
  fail: "사진을 읽지 못했어요. 직접 입력해 주세요",
};

/** 주소의 ?capture= 처럼 밖에서 온 값이 실패 이유인지 */
export const isCaptureFailure = (v: unknown): v is CaptureFailure => typeof v === "string" && Object.hasOwn(FALLBACK_TEXT, v);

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

export type EditedField = "name" | "price" | "mall" | "category";

/** 확인 화면에서 AI가 읽은 값과 달라진 칸 (측정용, 값은 담지 않는다). 상품명은 앞뒤 공백만 무시한다 */
export function editedFields(ai: CaptureItem, final: { name: string; price: number; mall: Mall; category: Category }): EditedField[] {
  const changed: Record<EditedField, boolean> = {
    name: final.name.trim() !== ai.name.trim(),
    price: final.price !== ai.price, // 못 읽은 것(null)을 사람이 넣었으면 고친 것
    mall: final.mall !== ai.mall,
    category: final.category !== ai.category,
  };
  return (Object.keys(changed) as EditedField[]).filter((field) => changed[field]);
}

/** 고른 사진을 /try로 넘길 때 쓰는 sessionStorage 키 */
export const CAPTURE_KEY = "tilde.capture";
/** 기기별 하루 사용 횟수를 두는 localStorage 키 */
export const CAPTURE_COUNT_KEY = "tilde.captureCount";
export const DEVICE_DAILY_CAP = 20;

/** 이번 시도까지 센 오늘(KST)의 횟수. 날짜가 바뀌었거나 저장된 값이 이상하면 1부터 */
export function nextCount(stored: unknown, today: string): { day: string; n: number } {
  const { day, n } = (stored ?? {}) as { day?: unknown; n?: unknown };
  return { day: today, n: day === today && Number.isInteger(n) && (n as number) > 0 ? (n as number) + 1 : 1 };
}
