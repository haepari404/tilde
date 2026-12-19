import { formatPrice } from "@/lib/format";
import { savedCard, summaryChip } from "@/lib/card";
import type { SavedItem } from "@/lib/types";
import { VERDICT_LABEL, VERDICT_OF } from "@/lib/verdict";
import { FromHomeLink } from "./FromHomeLink";

const DOT = {
  buy: "bg-verdict-buy/16 text-verdict-buy",
  wait: "bg-verdict-wait/16 text-verdict-wait",
  skip: "bg-verdict-skip/16 text-verdict-skip",
};

const day = (t: number) => `${new Date(t).getMonth() + 1}.${new Date(t).getDate()}`;

/** 저장한 상품 한 장. 누르면 저장한 결과, 답이 온전하지 않으면 다시 판단. compact는 홈용(가격 줄 없음) */
export function SavedCardRow({ item, compact = false, due = false, onOpen }: { item: SavedItem; compact?: boolean; due?: boolean; onOpen: (view: boolean) => void }) {
  const card = savedCard(item);
  const chip = card && summaryChip(item, card);
  return (
    <FromHomeLink href={card ? `/saved?id=${item.id}` : `/try?id=${item.id}`} onClick={() => onOpen(!!card)} className="block rounded-2xl border border-line bg-surface px-[15px] py-3.5">
      <span className="flex items-center justify-between">
        <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${DOT[item.verdict]}`}>
          <span aria-hidden className="size-[7px] rounded-full bg-current" />
          {VERDICT_LABEL[VERDICT_OF[item.verdict]]}
        </span>
        <span className="text-xs text-sub">{day(item.decidedAt)}</span>
      </span>
      <span className="mt-2 block text-base font-bold break-words">
        {item.mall} · {item.name}
      </span>
      {!compact && (
        <span className="mt-1.5 block text-xs text-sub">
          {formatPrice(item.price)}
          {chip && ` · ${chip}`}
        </span>
      )}
      {due && <span className="mt-1.5 block text-xs font-bold text-pink">다시 물어볼 때예요</span>}
    </FromHomeLink>
  );
}
