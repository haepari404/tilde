// "다시 볼 상품"(지금 사요·기다려요)만 브라우저에 저장한다
import { guessCategory, isCategory } from "./category.ts";
import { MALLS, QUESTIONS, type Answers, type SavedItem } from "./types.ts";

const KEY = "dasibom.waiting"; // 예전에 저장한 값을 그대로 읽으려고 키는 바꾸지 않는다

const isItem = (v: unknown): v is SavedItem => {
  const item = v as SavedItem;
  return (
    typeof item?.id === "string" && typeof item.name === "string" && typeof item.price === "number" &&
    (MALLS as readonly string[]).includes(item.mall) && typeof item.decidedAt === "number"
  );
};

/** 저장된 글을 읽는다. verdict가 없던 예전 값은 "wait"으로 본다. 최신순 */
export function parseSaved(raw: string | null): SavedItem[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter(isItem)
      .map((item) => ({ ...item, category: isCategory(item.category) ? item.category : guessCategory(item.name), verdict: item.verdict === "buy" ? ("buy" as const) : ("wait" as const) }))
      .sort((a, b) => b.decidedAt - a.decidedAt);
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

/** 저장된 답이 모두 올바르면(예전 상품은 sale을 채워서) 돌려준다. 아주 예전 값처럼 답이 없으면 null (결과를 다시 만들 수 없다) */
/** 4번째 질문 전에 저장한 상품인지. 그렇다면 4번째 칩은 보여 주지 않는다 */
export const hasSale = (item: SavedItem) => (item.answers as Partial<Answers> | undefined)?.sale !== undefined;

export function answersOf(item: SavedItem): Answers | null {
  const stored = item.answers as Partial<Record<string, string>> | undefined;
  if (!stored) return null;
  // 없어진 선택지 "세일 기다리는 중"으로 저장한 값은 "좀 비싸요"로 읽는다
  const migrated = stored.price === "세일 기다리는 중" ? { ...stored, price: "좀 비싸요" } : stored;
  // 4번째 질문 전에 저장한 상품은 "그래도 갖고 싶어요"로 본다
  const answers: Partial<Record<string, string>> = { sale: "그래도 갖고 싶어요", ...migrated };
  return QUESTIONS.every((q) => (q.options as readonly string[]).includes(answers[q.key] ?? "")) ? (answers as Answers) : null;
}
