// "다시 볼 상품"(지금 사요·기다려요)만 브라우저에 저장한다
import { MALLS, type SavedItem } from "./types.ts";

const KEY = "dasibom.waiting"; // 예전에 저장한 값을 그대로 읽으려고 키는 바꾸지 않는다

const isItem = (v: unknown): v is SavedItem => {
  const item = v as SavedItem;
  return (
    typeof item?.id === "string" && typeof item.name === "string" && typeof item.price === "number" &&
    (MALLS as readonly string[]).includes(item.mall) && typeof item.decidedAt === "number"
  );
};

/** 저장된 글을 읽는다. verdict가 없던 예전 값은 "wait"으로 본다. 오래된 것부터 */
export function parseSaved(raw: string | null): SavedItem[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter(isItem)
      .map((item) => ({ ...item, verdict: item.verdict === "buy" ? ("buy" as const) : ("wait" as const) }))
      .sort((a, b) => a.decidedAt - b.decidedAt);
  } catch {
    return [];
  }
}

/** 같은 상품은 덮어쓴다 */
export const upsertSaved = (list: SavedItem[], item: SavedItem) => [...list.filter((s) => s.id !== item.id), item];

export function loadSaved(): SavedItem[] {
  try {
    return parseSaved(localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

function write(items: SavedItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export const saveItem = (item: SavedItem) => write(upsertSaved(loadSaved(), item));
export const removeSaved = (id: string) => write(loadSaved().filter((s) => s.id !== id));
