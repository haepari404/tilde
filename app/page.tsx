import { HomeCta } from "@/components/HomeCta";
import { SampleCard } from "@/components/SampleCard";
import { Toast } from "@/components/Toast";
import { SavedList } from "@/components/SavedList";
import { BottomBar, Logo } from "@/components/ui";

export default function Home() {
  return (
    <>
      <Toast />
      <div className="px-5 pt-[env(safe-area-inset-top)]">
        <Logo />
      </div>
      <div className="bg-hero pb-10 text-hero-text">
        {/* 위쪽 줄 실루엣만 담은 그림. 자르지 않고 가로로 꽉 채운다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero-top.svg" alt="" className="block h-auto w-full" />
        <div className="px-5 pt-1">
          <h1 className="text-2xl font-bold">살까~ 말까~</h1>
          <p className="mt-2 text-base opacity-[0.92]">장바구니 앞에서 멈춘 상품, 같이 봐요</p>
        </div>
      </div>
      <div className="relative -mt-6 flex-1 rounded-t-3xl bg-bg pt-6">
        <SavedList />
        <SampleCard />
      </div>
      <BottomBar>
        <HomeCta />
      </BottomBar>
    </>
  );
}
