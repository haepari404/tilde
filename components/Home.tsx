"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { trackCtaClicked, trackHomeViewed } from "@/lib/analytics";
import { isDue } from "@/lib/due";
import { FromHomeLink } from "./FromHomeLink";
import { SavedCardRow } from "./SavedCardRow";
import { Toast } from "./Toast";
import { UndoToast } from "./UndoToast";
import { useSaved } from "./useSaved";
import { Header } from "./ui";

export function Home() {
  const { items, now, removed, expireUndo, act, remove, undo } = useSaved();
  const [notice, setNotice] = useState(false);
  useEffect(() => trackHomeViewed(), []);
  const due = now ? items.find((item) => isDue(item, now)) : undefined;

  return (
    <div className="pb-10">
      <Toast />
      {removed && <UndoToast removed={removed} onUndo={() => undo(removed)} onExpire={expireUndo} />}
      <Header count={items.length} />
      <div className="px-[18px] pt-4">
        {due && (
          <section aria-label="다시 물어볼 상품" className="mb-2.5 rounded-2xl bg-verdict-wait/16 px-4 py-[15px]">
            <div className="flex items-center justify-between text-xs font-bold text-verdict-wait">
              <p>이틀 전 담아 둔 상품</p>
              <button type="button" className="min-h-9 pl-3" onClick={() => remove(due)}>
                이제 안 살래요
              </button>
            </div>
            <p className="mt-1 text-base font-bold break-words">
              &quot;{due.mall} · {due.name}&quot;, 아직 생각나요?
            </p>
            <FromHomeLink href={`/try?id=${due.id}`} onClick={() => act("rejudge", due)} className="mt-2.5 flex min-h-10 items-center justify-center rounded-full border border-verdict-wait text-xs font-bold text-verdict-wait">
              지금 다시 결정하기
            </FromHomeLink>
          </section>
        )}

        <h1 className="text-2xl font-bold">살까~ 말까~</h1>
        <p className="mt-1 text-base text-sub">장바구니 앞에서 멈춘 상품, 같이 봐요</p>

        {/* 사진에서 읽는 기능은 아직 없다. 누르면 안내만 한다 */}
        <button type="button" onClick={() => setNotice(true)} className="mt-11 flex w-full flex-col items-center rounded-2xl border border-dashed border-line bg-surface-2 px-[18px] pt-6 pb-5">
          <span aria-hidden className="relative block h-[92px] w-[152px]">
            <span className="absolute top-2.5 left-1.5 flex h-20 w-[94px] -rotate-7 flex-col justify-between rounded-2xl border border-art-line bg-art-surface p-2.5">
              <span className="h-1.5 w-12 rounded-full bg-surface-2" />
              <span className="h-1.5 w-16 rounded-full bg-surface-2" />
              <span className="h-1.5 w-9 rounded-full bg-surface-2" />
            </span>
            <span className="absolute top-0 right-0 flex h-[82px] w-[98px] rotate-6 flex-col items-start justify-between rounded-2xl bg-pink p-2.5 text-left text-xs leading-tight font-bold text-on-pink">
              <span className="rounded-full bg-on-pink/25 px-1.5">TILDA</span>
              <span>
                지금 사도
                <br />
                괜찮아요
              </span>
            </span>
          </span>
          <span className="mt-3.5 text-base font-bold text-pink">사진 고르기</span>
          <span className="mt-1 text-xs text-sub">29CM · 무신사 · 지그재그 · 오늘의집</span>
        </button>
        {notice && (
          <p role="status" className="mt-2 text-center text-xs text-sub">
            사진 읽기는 준비 중이에요. 아래에서 직접 입력해 주세요
          </p>
        )}

        <FromHomeLink href="/try" onClick={trackCtaClicked} className="mt-4 flex min-h-[46px] items-center justify-between rounded-2xl border border-line bg-surface px-[15px] text-xs font-bold text-sub">
          사진이 없다면 직접 입력하기
          <span aria-hidden>▾</span>
        </FromHomeLink>

        {items.length === 0 ? (
          <p className="mt-6 text-center text-xs text-sub">아직 담아 둔 상품이 없어서 판정 후 여기에 차곡차곡 쌓여요</p>
        ) : (
          <section aria-label="다시 볼 상품" className="mt-5 border-t border-line pt-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <h2>다시 볼 상품</h2>
              <Link href="/saved" className="flex min-h-9 items-center text-sub">
                전체 보기 →
              </Link>
            </div>
            <div className="mt-1">
              <SavedCardRow item={items[0]} compact onOpen={(view) => act(view ? "view_result" : "rejudge", items[0])} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
