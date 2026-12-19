"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trackCaptureStarted, trackCtaClicked, trackHomeViewed } from "@/lib/analytics";
import { CAPTURE_KEY } from "@/lib/capture";
import { isDue } from "@/lib/due";
import { shrinkImage } from "@/lib/image";
import { markFromHome } from "@/lib/nav";
import { FromHomeLink } from "./FromHomeLink";
import { SavedCardRow } from "./SavedCardRow";
import { Toast } from "./Toast";
import { UndoToast } from "./UndoToast";
import { useSaved } from "./useSaved";
import { Chevron, Header, primaryClass } from "./ui";
import { formatPrice } from "@/lib/format";

export function Home() {
  const { items, now, removed, expireUndo, act, remove, undo } = useSaved();
  const router = useRouter();

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // 같은 사진을 다시 골라도 반응하게
    if (!file) return;
    const image = await shrinkImage(file);
    // data URL의 base64 길이로 줄인 뒤 크기를 구한다
    trackCaptureStarted(image ? Math.floor(((image.length - image.indexOf(",") - 1) * 3) / 4) : undefined);
    let stored = false;
    try {
      if (image) {
        sessionStorage.setItem(CAPTURE_KEY, image);
        stored = true;
      }
    } catch {}
    markFromHome();
    router.push(stored ? "/try?step=read" : "/try?step=0&capture=fail");
  }
  useEffect(() => trackHomeViewed(), []);
  const due = now ? items.find((item) => isDue(item, now)) : undefined;

  return (
    <div className="flex flex-1 flex-col pb-6">
      <Toast />
      {removed && <UndoToast removed={removed} onUndo={() => undo(removed)} onExpire={expireUndo} />}
      <Header count={items.length} />
      <div className="flex flex-1 flex-col px-[18px] pt-4">
        {due && (
          <section aria-label="다시 물어볼 상품" className="mb-2.5 rounded-2xl bg-verdict-wait/16 px-4 py-[15px]">
            <p className="text-xs font-bold text-verdict-wait">아직 생각나요?</p>
            <div className="mt-1.5 flex items-start justify-between gap-3 text-base">
              <p className="min-w-0 font-bold break-words">
                {due.mall} · {due.name}
              </p>
              <p className="shrink-0 text-sub">{formatPrice(due.price)}</p>
            </div>
            <FromHomeLink href={`/try?id=${due.id}`} onClick={() => act("rejudge", due)} className="mt-3 flex min-h-10 items-center justify-center rounded-full border border-verdict-wait text-xs font-bold text-verdict-wait">
              지금 다시 결정하기
            </FromHomeLink>
            <button type="button" className="mt-1 flex min-h-9 w-full items-center justify-center text-xs text-sub underline" onClick={() => remove(due)}>
              이제 안 살래요
            </button>
          </section>
        )}

        <h1 className="text-2xl font-bold">살까~ 말까~</h1>
        <p className="mt-1 text-base text-sub">장바구니 앞에서 멈춘 상품, 같이 봐요</p>

        {/* 파일 창은 브라우저가 자동으로 열지 못하게 해서 홈에서 바로 고른다 */}
        <label className="group mt-11 flex w-full cursor-pointer flex-col items-center rounded-2xl border border-dashed border-line bg-surface-2 px-[18px] pt-6 pb-5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-text">
          <input type="file" accept="image/*" className="sr-only" onChange={pick} />
          {/* Figma 104:17 */}
          <span aria-hidden className="relative block h-[92px] w-[152px] motion-safe:transition-[scale] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-active:scale-[0.97]">
            <span className="absolute top-2 left-1.5 flex h-20 w-[94px] -rotate-7 flex-col justify-between rounded-2xl border border-art-line bg-art-surface p-2.5">
              <span className="h-1.5 w-[50px] rounded-full bg-surface-2" />
              <span className="h-1.5 w-[65px] rounded-full bg-surface-2" />
              <span className="h-1.5 w-9 rounded-full bg-surface-2" />
            </span>
            <span className="m-float absolute top-0.5 left-[50px] block h-[82px] w-[98px] rotate-6 rounded-[14px] bg-pink text-left font-bold text-on-pink drop-shadow-[0_10px_11px_#d61f693d]">
              <span className="absolute top-2.5 left-2.5 rounded-full bg-on-pink/25 px-1.5 py-0.5 text-[9px] leading-[1.5]">TILDA</span>
              <span className="absolute top-[41px] left-2.5 text-[11px] leading-[1.5] whitespace-nowrap">
                지금 사도
                <br />
                괜찮아요
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/home-object.svg" alt="" className="absolute top-[11.5px] left-[13px] h-[62px] w-[75.5px] max-w-none rotate-[4.6deg]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/home-spark.svg" alt="" className="absolute top-[5px] left-[23.4px] h-[2.1px] w-[1.7px] rotate-[4.6deg]" />
            </span>
          </span>
          <span className={`${primaryClass} mt-4 motion-safe:transition-[scale] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-active:scale-[0.97]`}>사진 고르기</span>
          <span className="mt-2.5 text-xs text-sub">29CM · 무신사 · 지그재그 · 오늘의집</span>
        </label>
        <p className="mt-2 text-center text-xs text-sub">사진은 AI가 정보만 읽고, 틸다엔 저장되지 않아요</p>

        {items.length === 0 ? (
          <p className="mt-6 text-center text-xs text-sub">판정한 상품은 여기에 차곡차곡 쌓여요</p>
        ) : (
          <section aria-label="다시 볼 상품" className="mt-5 border-t border-line pt-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <h2>다시 볼 상품</h2>
              <Link href="/saved" className="flex min-h-9 items-center text-sub">
                전체 보기
                <Chevron dir="right" />
              </Link>
            </div>
            <div className="mt-1">
              <SavedCardRow item={items[0]} compact onOpen={(view) => act(view ? "view_result" : "rejudge", items[0])} />
            </div>
          </section>
        )}

        <div className="mt-auto pt-6">
          <FromHomeLink href="/try" onClick={trackCtaClicked} className="flex h-[50px] w-full items-center justify-center rounded-full border border-line text-base font-bold text-sub">
            직접 입력하기
          </FromHomeLink>
        </div>
      </div>
    </div>
  );
}
