import Link from "next/link";

export const primaryClass =
  "flex h-14 w-full items-center justify-center rounded-2xl bg-brand text-base font-bold text-white active:opacity-90 disabled:bg-line disabled:text-sub";
/** v2 시안의 주 버튼: 검정 알약 */
export const pillClass =
  "flex h-[54px] w-full items-center justify-center rounded-full bg-ink text-base font-bold text-white active:opacity-90 disabled:bg-line disabled:text-sub";
export const secondaryClass =
  "flex h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-bold";

export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 mt-auto bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      {children}
    </div>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex h-11 items-center gap-2 font-extrabold ${light ? "text-[#FFF8E7]" : ""}`}>
      <svg viewBox="0 0 12 16" aria-hidden className={`h-4 w-3 ${light ? "fill-[#FFF8E7]" : "fill-ink"}`}>
        <path d="M0 0h12v16l-6-4-6 4Z" />
      </svg>
      틸다
    </Link>
  );
}
