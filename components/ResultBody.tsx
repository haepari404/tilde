"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { Card } from "@/lib/card";
import type { Category } from "@/lib/category";
import type { Item } from "@/lib/types";
import { Chevron } from "./ui";
import { VerdictCard } from "./VerdictCard";

/** 결과 화면의 본문: 판정 카드 + 상품 카드(펼쳐 보기, 버튼). 방금 판정과 저장한 결과가 같이 쓴다 */
export function ResultBody({ item, category, card, onExpand, children }: { item: Item; category: Category; card: Card; onExpand?: () => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="px-[18px] pt-4">
      <VerdictCard verdict={card.verdict} category={category} reason={card.reason} chips={card.chips} />
      <div className="mt-3.5 rounded-verdict border border-line bg-surface p-4">
        <div className="flex items-start justify-between gap-3 text-base">
          <p className="min-w-0 font-bold break-words">
            {item.mall} · {item.name}
          </p>
          <p className="shrink-0 font-[500] text-sub">{formatPrice(item.price)}</p>
        </div>
        {card.rows && (
          <div className="mt-3 rounded-fold border border-line px-3">
            <button type="button" aria-expanded={open} onClick={() => {
                if (!open) onExpand?.();
                setOpen(!open);
              }} className="flex h-[39px] w-full items-center justify-between text-[14px] text-sub">
              왜 이렇게 나왔는지 {open ? "접기" : "펼쳐 보기"}
              <Chevron dir={open ? "up" : "down"} />
            </button>
            {open && (
              <div className="pt-1 pb-4">
                <p className="text-xs text-sub">내가 고른 기준 전체</p>
                <dl className="mt-3 space-y-4">
                  {card.rows.map((row) => (
                    <div key={row.topic} className="flex items-start gap-3">
                      <dt className="w-24 shrink-0 text-xs leading-[22px] whitespace-nowrap text-sub">{row.topic}</dt>
                      <dd className="min-w-0 flex-1 text-right text-base leading-[22px] font-bold">{row.answerLabel}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        )}
        <div className="mt-3">{children}</div>
      </div>
      {card.verdict === "기다려요" && <p className="mt-3.5 text-xs text-sub">다시 볼 때 · 이틀 뒤, 다시 볼 상품에서 물어봐요</p>}
    </div>
  );
}
