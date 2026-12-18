"use client";

import { useEffect } from "react";
import { GROUPS, type Group } from "@/lib/group";

/** 1번 질문의 "바꾸기"를 누르면 뜨는 아래 시트 */
export function CategorySheet({ current, onPick, onClose }: { current: Group; onPick: (group: Group) => void; onClose: () => void }) {
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-bg/70" />
      <div role="dialog" aria-modal="true" aria-label="카테고리 고르기" className="relative w-full max-w-[430px] space-y-2.5 rounded-t-2xl bg-surface px-5 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div aria-hidden className="h-1 w-9 rounded-full bg-line" />
        <p className="text-lg font-bold">어떤 카테고리로 볼까요?</p>
        <p className="pb-1 text-xs text-sub">카테고리에 따라 1·2번 질문이 조금 달라져요.</p>
        {GROUPS.map((g) => (
          <button
            key={g.group}
            type="button"
            autoFocus={g.group === current}
            aria-pressed={g.group === current}
            onClick={() => onPick(g.group)}
            className={`w-full rounded-2xl border px-4 py-3.5 text-left ${g.group === current ? "border-pink" : "border-line"}`}
          >
            <span className="block text-base font-bold">{g.label}</span>
            <span className="block text-xs text-sub">{g.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
