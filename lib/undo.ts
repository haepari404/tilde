// "목록에서 빼기"를 되돌리기 위해, 뺀 상품을 홈까지 들고 간다. 한 번 읽으면 지운다
import { parseSaved } from "./saved.ts";
import type { SavedItem } from "./types.ts";

const KEY = "dasibom.undo";

export function queueUndo(item: SavedItem) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(item));
  } catch {
    // 저장소를 못 쓰면 되돌리기 안내만 건너뛴다
  }
}

export function takeUndo(): SavedItem | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw === null) return null;
    sessionStorage.removeItem(KEY);
    return parseSaved(`[${raw}]`)[0] ?? null;
  } catch {
    return null;
  }
}
