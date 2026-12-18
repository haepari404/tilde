"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackSavedItemAction, trackSavedListViewed, type SavedAction } from "@/lib/analytics";
import { isDue } from "@/lib/due";
import { formatPrice } from "@/lib/format";
import { guessKind } from "@/lib/kind";
import { viewable } from "@/lib/recheck";
import { loadSaved, removeSaved, saveItem } from "@/lib/saved";
import { mallLabel } from "@/lib/search";
import type { SavedItem } from "@/lib/types";
import { VERDICT_LABEL } from "@/lib/verdict";
import { clearFromHome } from "@/lib/nav";
import { takeUndo } from "@/lib/undo";
import { isReturnVisit } from "@/lib/visit";
import { BuyLink } from "./BuyLink";
import { FromHomeLink } from "./FromHomeLink";
import { Silhouette } from "./HeroCollage";
import { UndoToast } from "./UndoToast";

const VISIBLE = 3;

export function SavedList() {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState(0); // 목록을 연 시각. 배지는 열었을 때만 판단한다
  const [removed, setRemoved] = useState<SavedItem | null>(null); // 마지막으로 뺀 것 하나만 되돌릴 수 있다
  const expireUndo = useCallback(() => setRemoved(null), []);
  const ref = useRef<HTMLElement>(null);
  const count = items.length;

  // 홈을 열 때마다 방문을 기록하고, 저장된 상품을 읽는다
  useEffect(() => {
    isReturnVisit();
    clearFromHome(); // 홈에 도착했으니 "홈에서 왔다" 표시를 지운다
    setNow(Date.now());
    setItems(loadSaved());
    const fromResult = takeUndo(); // 저장된 결과 화면에서 빼고 온 경우
    if (fromResult) setRemoved(fromResult);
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

  const act = (action: SavedAction, item?: SavedItem) =>
    trackSavedItemAction(action, isReturnVisit(), item?.verdict, action === "rejudge" && !!item && isDue(item, now));

  function undo(item: SavedItem) {
    act("undo_dismiss", item);
    if (saveItem(item)) setItems(loadSaved()); // decidedAt까지 그대로라 원래 자리로 돌아온다
    setRemoved(null);
  }

  const toast = removed && <UndoToast removed={removed} onUndo={() => undo(removed)} onExpire={expireUndo} />;
  if (count === 0) return <>{toast}</>; // 마지막 하나를 빼도 되돌리기는 보여야 한다
  const shown = expanded ? items : items.slice(0, VISIBLE);

  return (
    <>
      {toast}
      <section ref={ref} aria-label="다시 볼 상품" className="mx-5 mb-5 rounded-2xl bg-soft px-4 pt-3">
        <h2 className="text-sm font-bold">다시 볼 상품 {count}개</h2>
        <ul>
          {shown.map((item) => (
            <li key={item.id} className="border-t border-line py-3 first:mt-2">
              {/* 상품 정보 부분이 링크다. 누르면 저장된 결과 화면. 버튼과 링크는 링크 안에 넣을 수 없어서 아래 줄에 따로 둔다 */}
              <FromHomeLink
                href={viewable(item) ? `/saved?id=${item.id}` : `/try?id=${item.id}`}
                onClick={() => act(viewable(item) ? "view_result" : "rejudge", item)}
                className="flex gap-3 rounded-lg"
              >
                <Silhouette kind={guessKind(item.name)} className="h-14 w-12 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{item.name}</p>
                  <p className="text-sm text-sub">
                    {item.mall} · {formatPrice(item.price)}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-sm font-bold">
                      {item.verdict === "buy" ? (
                        VERDICT_LABEL["지금 사요"]
                      ) : (
                        <>
                          기다리는 중
                          {item.targetPrice !== undefined && (
                            <>
                              {" · 목표 "}
                              <span className="text-brand">{formatPrice(item.targetPrice)}</span>
                            </>
                          )}
                        </>
                      )}
                    </p>
                  {isDue(item, now) && (
                    <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-bold text-pink">다시 물어볼 때예요</span>
                  )}
                </div>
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
                        className="flex h-11 items-center rounded-full bg-pink px-4 text-sm font-bold text-on-pink"
                      />
                    ) : (
                      <FromHomeLink
                        href={`/try?id=${item.id}`}
                        onClick={() => act("rejudge", item)}
                        className="flex h-11 items-center rounded-full bg-pink px-4 text-sm font-bold text-on-pink"
                      >
                        다시 판단하기
                      </FromHomeLink>
                    )}
                    <button
                      type="button"
                      className="h-11 text-sm text-sub underline"
                      onClick={() => {
                        act("dismiss", item);
                        if (removeSaved(item.id)) setRemoved(item);
                        setItems((list) => list.filter((s) => s.id !== item.id));
                      }}
                    >
                      목록에서 빼기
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
    </>
  );
}
