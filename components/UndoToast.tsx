"use client";

import { useEffect } from "react";

const SHOW_MS = 5000;

/**
 * "목록에서 뺐어요"와 되돌리기 버튼. 5초 뒤 사라지고, 그 뒤에는 되돌릴 수 없다
 * removed가 바뀌면(연달아 빼면) 5초를 다시 센다. onExpire는 값이 바뀌지 않는 함수를 넘긴다
 */
export function UndoToast({ removed, onUndo, onExpire }: { removed: object; onUndo: () => void; onExpire: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onExpire, SHOW_MS);
    return () => clearTimeout(timer);
  }, [removed, onExpire]);

  return (
    // 홈 하단 버튼 영역(BottomBar) 바로 위
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+5rem)] z-50 flex justify-center px-5">
      <div role="status" className="pointer-events-auto flex items-center gap-3 rounded-full border border-line bg-surface-2 pl-4 pr-2 text-sm text-ink">
        <p className="font-bold">목록에서 뺐어요</p>
        <button type="button" className="min-h-11 px-2 font-extrabold underline" onClick={onUndo}>
          되돌리기
        </button>
      </div>
    </div>
  );
}
