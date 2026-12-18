"use client";

import { useEffect } from "react";
import { trackDecisionViewed } from "@/lib/analytics";
import { chipsFor } from "@/lib/chips";
import { formatPrice } from "@/lib/format";
import { judge2, KEY_ORDER } from "@/lib/score";
import type { AnswersV2 } from "@/lib/types";
import { VERDICT_LABEL } from "@/lib/verdict";
import { verdictTone } from "./ui";

// 가상의 예시. 결론과 이유는 실제 판정(judge2)에 이 답을 넣어 만든다
const SAMPLE = { name: "울 블렌드 크롭 가디건", mall: "무신사", price: 59000 } as const;
const ANSWERS: AnswersV2 = { when: "month", have: "none", use: "sometimes", mind: "today", budget: "tight" };

/** 홈 흰 시트: 찜 캡처 → 틸다가 본 것. 캡처 그림은 자리 표시다 */
export function SampleCard() {
  const { verdict, reason, score, valueScore, topKey } = judge2("fashion", SAMPLE.price, ANSWERS, SAMPLE.name);
  const chip = chipsFor("fashion", ANSWERS, SAMPLE.name)[KEY_ORDER.indexOf(topKey)];

  useEffect(() => {
    trackDecisionViewed(verdict, "sample", { category: "fashion", score, valueScore, topKey }); // 예시 카드를 봄 (is_sample=true, 페이지를 한 번 열 때 한 번)
  }, [verdict, score, valueScore, topKey]);

  return (
    <section className="px-5 pb-6 pt-1">
      <h2 className="text-lg font-bold">캡처 한 장이면, 이렇게 봐요</h2>
      <div className="mt-3.5 flex items-stretch gap-2.5">
        <div aria-hidden className="relative h-[236px] w-[150px] shrink-0 overflow-hidden rounded-2xl border border-line bg-surface">
          <p className="absolute top-[7px] left-[9px] text-xs font-bold">찜</p>
          <div className="absolute top-[27px] left-[9px] flex size-[130px] items-center justify-center rounded-md bg-soft">
            <span className="text-xs font-medium text-sub">상품 사진</span>
          </div>
          <p className="absolute top-[163px] right-1 left-[9px] truncate text-xs font-medium">{SAMPLE.name}</p>
          <p className="absolute top-[183px] left-[9px] text-xs font-bold">{formatPrice(SAMPLE.price)}</p>
          <p className="absolute top-[205px] left-[9px] text-xs text-sub">{SAMPLE.mall}</p>
        </div>
        <span aria-hidden className="self-center text-xl text-sub">→</span>
        <div className="flex min-h-[236px] min-w-px flex-1 flex-col justify-center gap-2 rounded-2xl border border-line px-3.5 py-4">
          <p className={`text-lg leading-snug font-bold ${verdictTone[verdict]}`}>{VERDICT_LABEL[verdict]}.</p>
          <p className="text-xs leading-normal text-sub">{reason}</p>
          <span className="self-start rounded-md bg-soft px-2 py-1 text-xs font-medium text-pink">{chip}</span>
        </div>
      </div>
      <div className="mt-3.5 flex justify-between text-xs font-medium text-sub">
        <span>내 찜 캡처</span>
        <span>틸다가 본 것</span>
      </div>
    </section>
  );
}
