"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadSaved } from "@/lib/saved";
import type { Verdict } from "@/lib/verdict";

/** 주 버튼: 모든 화면에서 핑크 알약, 흰 글자 */
export const primaryClass =
  "flex h-[50px] w-full items-center justify-center rounded-full bg-pink text-[16px] font-bold text-on-pink active:opacity-90 disabled:bg-line disabled:text-sub";
/** 주 버튼 아래의 글자 버튼 */
export const linkClass = "flex min-h-11 w-full items-center justify-center text-base text-sub";

/** 판정 카드의 배경 (globals.css) */
export const verdictCard: Record<Verdict, string> = {
  "지금 사요": "verdict-card-buy",
  기다려요: "verdict-card-wait",
  "안 사도 돼요": "verdict-card-skip",
};

/** 화살표는 글자 대신 선 아이콘 */
const CHEVRON = { left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", up: "M5 15l7-7 7 7", down: "M5 9l7 7 7-7" };
export function Chevron({ dir, className = "size-4" }: { dir: keyof typeof CHEVRON; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={CHEVRON[dir]} />
    </svg>
  );
}

/** 위쪽 줄: 로고와 "다시 볼 상품 N". count를 주면 그 값을 쓰고, 0이면 버튼을 숨긴다 */
export function Header({ active = false, count, onBack }: { active?: boolean; count?: number; onBack?: () => void }) {
  const [stored, setStored] = useState(0);
  useEffect(() => setStored(loadSaved().length), []);
  const n = count ?? stored;
  return (
    <header className="flex min-h-9 items-center justify-between px-[18px] pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <div className="flex items-center gap-1">
        {onBack && (
          <button type="button" aria-label="뒤로 가기" onClick={onBack} className="-ml-2.5 flex size-9 items-center justify-center">
            <Chevron dir="left" className="size-6" />
          </button>
        )}
        <Link href="/" className="flex h-9 items-center text-lg font-bold text-logo">
          TILDA
        </Link>
      </div>
      {n > 0 && (
        <Link href="/saved" className={`flex h-[33px] items-center rounded-full border px-[13px] text-[14px] font-bold ${active ? "border-pink bg-pink text-bg" : "border-line bg-surface"}`}>
          다시 볼 상품 {n}
        </Link>
      )}
    </header>
  );
}
