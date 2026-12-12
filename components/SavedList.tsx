"use client";

import { useEffect, useRef, useState } from "react";
import { trackSavedItemAction, trackSavedListViewed, type SavedAction } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { guessKind } from "@/lib/kind";
import { answersOf, loadSaved, removeSaved } from "@/lib/saved";
import { mallLabel } from "@/lib/search";
import type { SavedItem } from "@/lib/types";
import { clearFromHome } from "@/lib/nav";
import { isReturnVisit } from "@/lib/visit";
import { BuyLink } from "./BuyLink";
import { FromHomeLink } from "./FromHomeLink";
import { Silhouette } from "./HeroCollage";

const VISIBLE = 3;

export function SavedList() {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const count = items.length;

  // 홈을 열 때마다 방문을 기록하고, 저장된 상품을 읽는다
  useEffect(() => {
    isReturnVisit();
    clearFromHome(); // 홈에 도착했으니 "홈에서 왔다" 표시를 지운다
    setItems(loadSaved());
  }, []);

  function trackOpen() {
    if (count > 0) trackSavedListViewed(count); // 페이지를 한 번 열 때 한 번만 보낸다
  }

  // 목록이 화면에 절반 이상 보이면 측정
  useEffect(() => {
    const node = ref.current;
    if (!node || count === 0) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        trackOpen();
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  if (count === 0) return null;

  const act = (action: SavedAction, item?: SavedItem) => trackSavedItemAction(action, isReturnVisit(), item?.verdict);
  const shown = expanded ? items : items.slice(0, VISIBLE);

  return (
    <section ref={ref} aria-label="다시 볼 상품" className="mx-5 mb-5 rounded-2xl bg-soft px-4 pt-3">
      <h2 className="text-sm font-bold">다시 볼 상품 {count}개</h2>
      <ul>
        {shown.map((item) => (
          <li key={item.id} className="border-t border-line py-3 first:mt-2">
            {/* 상품 정보 부분이 링크다. 누르면 저장된 결과 화면. 버튼과 링크는 링크 안에 넣을 수 없어서 아래 줄에 따로 둔다 */}
            <FromHomeLink
              href={answersOf(item) ? `/saved?id=${item.id}` : `/try?id=${item.id}`}
              onClick={() => act(answersOf(item) ? "view_result" : "rejudge", item)}
              className="flex gap-3 rounded-lg"
            >
              <Silhouette kind={guessKind(item.name)} className="h-14 w-12 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{item.name}</p>
                <p className="text-sm text-sub">
                  {item.mall} · {formatPrice(item.price)}
                </p>
                <p className="text-sm font-bold">
                  {item.verdict === "buy" ? (
                    "지금 사요"
                  ) : (
                    <>
                      기다려요
                      {item.targetPrice !== undefined && (
                        <>
                          {" · 목표 "}
                          <span className="text-brand">{formatPrice(item.targetPrice)}</span>
                        </>
                      )}
                    </>
                  )}
                </p>
              </div>
              <span aria-hidden className="self-center text-xl text-sub">
                ›
              </span>
            </FromHomeLink>
            <div className="pl-[60px]">
                <div className="mt-1 flex items-center gap-4">
                  {item.verdict === "buy" ? (
                    <BuyLink
                      name={item.name}
                      mall={item.mall}
                      onClick={() => act("view_shop", item)}
                      className="flex h-11 items-center rounded-xl bg-ink px-4 text-sm font-bold text-white"
                    />
                  ) : (
                    <FromHomeLink
                      href={`/try?id=${item.id}`}
                      onClick={() => act("rejudge", item)}
                      className="flex h-11 items-center rounded-xl bg-ink px-4 text-sm font-bold text-white"
                    >
                      다시 판단하기
                    </FromHomeLink>
                  )}
                  <button
                    type="button"
                    className="h-11 text-sm text-sub underline"
                    onClick={() => {
                      act("dismiss", item);
                      removeSaved(item.id);
                      setItems((list) => list.filter((s) => s.id !== item.id));
                    }}
                  >
                    그만 볼래요
                  </button>
                </div>
            </div>
          </li>
        ))}
      </ul>
      {!expanded && count > VISIBLE && (
        <button
          type="button"
          className="h-12 w-full border-t border-line text-sm font-bold underline"
          onClick={() => {
            act("expand");
            trackOpen();
            setExpanded(true);
          }}
        >
          {count - VISIBLE}개 더 보기
        </button>
      )}
      {(expanded || count <= VISIBLE) && <div className="h-1" />}
    </section>
  );
}
