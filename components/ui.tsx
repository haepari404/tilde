"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export const primaryClass =
  "flex h-14 w-full items-center justify-center rounded-2xl bg-brand text-base font-bold text-white active:opacity-90";
export const secondaryClass =
  "flex h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-bold";

export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 mt-auto bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      {children}
    </div>
  );
}

export function BackHeader({ title }: { title?: string }) {
  const router = useRouter();
  return (
    <header className="flex h-14 items-center gap-2 px-3">
      <button type="button" aria-label="뒤로 가기" onClick={() => router.back()} className="h-11 w-11 text-2xl">
        ‹
      </button>
      {title && <h1 className="text-base font-bold">{title}</h1>}
    </header>
  );
}

export function Loading() {
  return <p className="p-10 text-center text-sm text-sub">불러오는 중…</p>;
}

export function Empty() {
  return (
    <div className="flex flex-1 flex-col">
      <p className="m-auto px-5 text-center text-sm text-sub">아직 모은 상품이 없어요.</p>
      <BottomBar>
        <Link href="/" className={primaryClass}>
          홈으로 가기
        </Link>
      </BottomBar>
    </div>
  );
}
