"use client";

import Link from "next/link";
import { HeroCollage } from "@/components/HeroCollage";
import { BottomBar, primaryClass } from "@/components/ui";
import { UploadInput } from "@/components/UploadInput";
import { WaitingCard } from "@/components/WaitingCard";
import { useProducts } from "@/lib/store";
import { MALLS } from "@/lib/types";

export default function Home() {
  const { products, error } = useProducts();
  return (
    <>
      <header className="flex h-14 items-center gap-2 px-5 font-extrabold">
        <svg viewBox="0 0 12 16" aria-hidden className="h-4 w-3 fill-brand">
          <path d="M0 0h12v16l-6-4-6 4Z" />
        </svg>
        다시봄
      </header>
      {error && <p role="alert" className="px-5 pb-2 text-xs text-brand">{error}</p>}
      <div className="pb-4 empty:hidden">
        <WaitingCard />
      </div>
      <HeroCollage />
      <div className="px-5">
        <h1 className="mt-6 text-[28px] font-extrabold leading-tight">
          저장해둔 거,
          <br />몇 개나 샀어요?
        </h1>
        <p className="mt-2 text-sm text-sub">찜 목록 캡처를 올리면 한곳에 모아 비교해드려요</p>
        <ul className="mt-5 grid grid-cols-4 gap-2 text-center text-xs text-sub">
          {MALLS.map((mall) => (
            <li key={mall}>
              <span className="mx-auto mb-1 flex h-11 w-11 items-center justify-center rounded-full bg-blush font-bold text-brand">
                {mall.slice(0, mall === "29CM" ? 2 : 1)}
              </span>
              {mall}
            </li>
          ))}
        </ul>
      </div>
      <BottomBar>
        <p className="mb-2 text-center text-[11px] text-sub">
          캡처는 상품을 읽기 위해 AI API로 전송돼요. 다시봄 서버에는 저장하지 않아요.
        </p>
        <UploadInput label="스크린샷 올리기" className={primaryClass} />
        {products.length > 0 && (
          <Link href="/list" className="block py-3 text-center text-sm underline">
            이어보기
          </Link>
        )}
      </BottomBar>
    </>
  );
}
