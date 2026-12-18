"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { trackSavedItemAction, type SavedAction } from "@/lib/analytics";
import { savedCard } from "@/lib/card";
import { isDue } from "@/lib/due";
import { loadSaved, removeSaved } from "@/lib/saved";
import { queueUndo } from "@/lib/undo";
import { guessCategory } from "@/lib/category";
import { isReturnVisit } from "@/lib/visit";
import type { SavedItem, SavedVerdict } from "@/lib/types";
import { BuyLink } from "./BuyLink";
import { ResultBody } from "./ResultBody";
import { SavedCardRow } from "./SavedCardRow";
import { Toast } from "./Toast";
import { UndoToast } from "./UndoToast";
import { useSaved } from "./useSaved";
import { Header, linkClass, primaryClass } from "./ui";

/** /saved는 다시 볼 상품 목록, /saved?id= 는 저장한 결과 */
export function SavedScreen() {
  const id = useSearchParams().get("id");
  return id ? <Detail id={id} /> : <List />;
}

const FILTERS: [SavedVerdict | "all", string][] = [
  ["all", "전체"],
  ["buy", "지금 사도"],
  ["wait", "기다려도"],
  ["skip", "안 사도"],
];

/** 목록의 묶음 순서 */
const GROUPS: SavedVerdict[] = ["wait", "buy", "skip"];
/** 상품이 이보다 적으면 필터 칩을 숨긴다 */
const FILTER_FROM = 4;

function List() {
  const { items, now, removed, expireUndo, act, undo } = useSaved();
  const [filter, setFilter] = useState<SavedVerdict | "all">("all");
  const filtering = items.length >= FILTER_FROM;
  const groups = GROUPS.filter((v) => !filtering || filter === "all" || filter === v)
    .map((verdict) => ({ verdict, list: items.filter((item) => item.verdict === verdict) }))
    .filter((group) => group.list.length > 0);

  return (
    <div className="pb-10">
      <Toast />
      {removed && <UndoToast removed={removed} onUndo={() => undo(removed)} onExpire={expireUndo} />}
      <Header active count={items.length} />
      <div className="px-[18px] pt-4">
        <h1 className="sr-only">다시 볼 상품</h1>
        {filtering && (
          <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="판정으로 고르기">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold ${filter === key ? "border-pink bg-pink text-bg" : "border-line bg-surface text-sub"}`}
              >
                {key === "all" ? `${label} ${items.length}` : label}
              </button>
            ))}
          </div>
        )}
        <div className="space-y-5">
          {groups.map(({ verdict, list }) => (
            <section key={verdict}>
              <h2 className="mb-2 text-xs font-bold text-sub">{FILTERS.find(([key]) => key === verdict)![1]}</h2>
              <ul className="space-y-2.5">
                {list.map((item) => (
                  <li key={item.id}>
                    <SavedCardRow item={item} due={!!now && isDue(item, now)} onOpen={(view) => act(view ? "view_result" : "rejudge", item)} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {groups.length === 0 && <p className="py-8 text-center text-xs text-sub">여기에는 아직 담아 둔 상품이 없어요</p>}
        <Link href="/" className={`${primaryClass} mt-4`}>
          새 상품 물어보기
        </Link>
      </div>
    </div>
  );
}

function Detail({ id }: { id: string }) {
  const router = useRouter();
  const [item, setItem] = useState<SavedItem | null | undefined>(undefined);
  useEffect(() => setItem(loadSaved().find((s) => s.id === id) ?? null), [id]);
  const card = item ? savedCard(item) : null;
  const act = (action: SavedAction) =>
    item && trackSavedItemAction(action, isReturnVisit(), item.verdict, action === "rejudge" && isDue(item, Date.now()));

  const shop = (label: string, className: string) => item && <BuyLink name={item.name} mall={item.mall} label={label} onClick={() => act("view_shop")} className={className} />;

  return (
    <div className="pb-6">
      <Header />
      {item === undefined ? null : !item || !card ? (
        <div className="px-[18px] pt-6 text-center">
          <p className="pb-4 font-bold">저장된 상품을 찾을 수 없어요</p>
          <Link href="/" className={primaryClass}>
            홈으로
          </Link>
        </div>
      ) : (
        <ResultBody item={item} category={item.category ?? guessCategory(item.name)} card={card}>
          {item.verdict === "buy" && shop("쇼핑몰에서 보러 가기", primaryClass)}
          {item.verdict !== "buy" && (
            <>
              <button
                type="button"
                className={primaryClass}
                onClick={() => {
                  act("rejudge");
                  router.replace(`/try?id=${item.id}`);
                }}
              >
                지금 다시 결정하기
              </button>
              {shop("쇼핑몰에서 지금 가격 보기", linkClass)}
            </>
          )}
          <button
            type="button"
            className={linkClass}
            onClick={() => {
              act("dismiss");
              if (removeSaved(item.id)) queueUndo(item);
              router.replace("/saved");
            }}
          >
            목록에서 빼기
          </button>
        </ResultBody>
      )}
    </div>
  );
}
