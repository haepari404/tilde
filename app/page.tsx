import type { Viewport } from "next";
import { FromHomeLink } from "@/components/FromHomeLink";
import { SampleCard } from "@/components/SampleCard";
import { Toast } from "@/components/Toast";
import { SavedList } from "@/components/SavedList";
import { BottomBar, Logo, primaryClass } from "@/components/ui";

const MAGENTA = "#AD2758"; // hero-top.svg 배경색과 같다
const CREAM_TEXT = "#FFF8E7";

// 상태바는 홈만 마젠타
export const viewport: Viewport = { themeColor: MAGENTA };

export default function Home() {
  return (
    <>
      <Toast />
      <div className="pt-[env(safe-area-inset-top)] pb-10" style={{ background: MAGENTA, color: CREAM_TEXT }}>
        <div className="px-5" style={{ color: CREAM_TEXT }}>
          <Logo light />
        </div>
        {/* 위쪽 줄 실루엣만 담은 그림. 자르지 않고 가로로 꽉 채운다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero-top.svg" alt="" className="block h-auto w-full" />
        <div className="px-5 pt-2">
          <h1 className="text-2xl font-extrabold leading-tight">
            찜해 둔 거, 살까 말까
            <br />
            대신 정해 줄게요
          </h1>
          <p className="mt-2 text-sm opacity-90">상품 하나, 질문 3개면 끝나요</p>
        </div>
      </div>
      <div className="relative -mt-6 flex-1 rounded-t-3xl bg-white pt-5">
        <SavedList />
        <SampleCard />
      </div>
      <BottomBar>
        <FromHomeLink href="/try" className={primaryClass}>
          살까 말까 묻기
        </FromHomeLink>
      </BottomBar>
    </>
  );
}
