"use client";

import { useEffect } from "react";
import { trackDecisionViewed } from "@/lib/analytics";
import { chipsFor, highlightKeys, waitNote } from "@/lib/chips";
import { judge2 } from "@/lib/score";
import { defaultTarget } from "@/lib/target";
import type { AnswersV2 } from "@/lib/types";
import { DecisionCard } from "./DecisionCard";

// 가상의 예시. 결론과 이유는 실제 판정(judge2)에 이 답을 넣어 만든다
const SAMPLE = { name: "울 블렌드 크롭 가디건", mall: "무신사", price: 59000 } as const;
const ANSWERS: AnswersV2 = { when: "month", have: "none", use: "sometimes", mind: "today", budget: "tight" };

export function SampleCard() {
  const { verdict, reason, keys, score, valueScore, topKey } = judge2("fashion", SAMPLE.price, ANSWERS, SAMPLE.name);

  useEffect(() => {
    trackDecisionViewed(verdict, "sample", { category: "fashion", score, valueScore, topKey }); // 예시 카드를 봄 (is_sample=true, 페이지를 한 번 열 때 한 번)
  }, [verdict, score, valueScore, topKey]);

  return (
    <section className="px-5 pb-6 pt-1">
      <h2 className="text-lg font-extrabold">이렇게 정해 줘요</h2>
      <div className="mt-3">
        <DecisionCard verdict={verdict} reason={reason} note={waitNote(defaultTarget(SAMPLE.price))} chips={chipsFor("fashion", ANSWERS, SAMPLE.name)} highlight={highlightKeys(keys)} item={SAMPLE} badge="예시" />
      </div>
    </section>
  );
}
