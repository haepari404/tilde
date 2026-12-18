import Link from "next/link";
import type { Verdict } from "@/lib/verdict";

/** 주 버튼: 모든 화면에서 핑크 알약, 흰 글자 */
export const primaryClass =
  "flex h-[54px] w-full items-center justify-center rounded-full bg-pink text-lg font-bold text-on-pink active:opacity-90 disabled:bg-line disabled:text-sub";
/** 판정 3단계의 색 */
export const verdictTone: Record<Verdict, string> = {
  "지금 사요": "text-verdict-buy",
  기다려요: "text-verdict-wait",
  "안 사도 돼요": "text-verdict-skip",
};
/** 판정 카드의 배경 (globals.css) */
export const verdictCard: Record<Verdict, string> = {
  "지금 사요": "verdict-card-buy",
  기다려요: "verdict-card-wait",
  "안 사도 돼요": "verdict-card-skip",
};
export const secondaryClass =
  "flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-bold";

export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 mt-auto bg-bg px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      {children}
    </div>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex h-11 items-center text-lg font-bold text-pink">
      TILDA
    </Link>
  );
}
