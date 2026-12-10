import Link from "next/link";
import { SampleResult } from "@/components/SampleResult";
import { BottomBar, Logo, primaryClass } from "@/components/ui";
import { SavedList } from "@/components/SavedList";

const MAGENTA = "#AD2758"; // hero.svg 배경색과 같다
const CREAM_TEXT = "#FFF8E7";

export default function Home() {
  return (
    <>
      <div
        className="relative flex min-h-[40dvh] flex-col overflow-hidden px-5 pb-12 pt-[env(safe-area-inset-top)]"
        style={{ background: MAGENTA }}
      >
        {/* 실루엣은 위쪽에만 보이게 위로 정렬하고, 이미지 영역 끝에서 그대로 잘린다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero.svg" alt="" className="absolute inset-x-0 top-[calc(env(safe-area-inset-top)+2.75rem)] h-[56%] w-full object-cover object-top" />
        <div className="relative">
          <Logo light />
        </div>
        <div className="relative mt-auto pt-24" style={{ color: CREAM_TEXT }}>
          <span
            className="rounded-full px-2.5 py-1 text-xs font-bold"
            style={{ background: CREAM_TEXT, color: MAGENTA }}
          >
            예시
          </span>
          <h1 className="mt-2 text-2xl font-extrabold leading-tight">12개 중 4개는 지금 사도 돼요</h1>
        </div>
      </div>
      <div className="relative -mt-6 flex-1 rounded-t-3xl bg-white pt-5">
        <SavedList />
        <SampleResult />
      </div>
      <BottomBar>
        <Link href="/try" className={primaryClass}>
          내 걸로 해보기
        </Link>
      </BottomBar>
    </>
  );
}
