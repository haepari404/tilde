"use client";

import { useCallback, useEffect, useState } from "react";
import { trackSavedItemAction, trackSavedListViewed, type SavedAction } from "@/lib/analytics";
import { isDue } from "@/lib/due";
import { loadSaved, removeSaved, saveItem } from "@/lib/saved";
import { takeUndo } from "@/lib/undo";
import { clearFromHome } from "@/lib/nav";
import { isReturnVisit } from "@/lib/visit";
import type { SavedItem } from "@/lib/types";

/** 홈과 목록이 같이 쓰는 저장 목록. 빼기와 되돌리기, 측정 */
export function useSaved() {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [now, setNow] = useState(0); // 화면을 연 시각
  const [removed, setRemoved] = useState<SavedItem | null>(null);
  const expireUndo = useCallback(() => setRemoved(null), []);

  useEffect(() => {
    isReturnVisit();
    clearFromHome();
    setNow(Date.now());
    const list = loadSaved();
    setItems(list);
    const fromResult = takeUndo(); // 저장한 결과 화면에서 빼고 온 경우
    if (fromResult) setRemoved(fromResult);
    if (list.length > 0) trackSavedListViewed(list.length);
  }, []);

  const act = (action: SavedAction, item?: SavedItem) =>
    trackSavedItemAction(action, isReturnVisit(), item?.verdict, action === "rejudge" && !!item && isDue(item, now));

  function remove(item: SavedItem) {
    act("dismiss", item);
    if (removeSaved(item.id)) setRemoved(item);
    setItems(loadSaved());
  }

  function undo(item: SavedItem) {
    act("undo_dismiss", item);
    if (saveItem(item)) setItems(loadSaved());
    setRemoved(null);
  }

  return { items, now, removed, expireUndo, act, remove, undo };
}
