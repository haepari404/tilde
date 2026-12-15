"use client";

import { useEffect } from "react";
import { trackDecisionViewed } from "@/lib/analytics";
import { answerLabels, highlightOf, waitNote } from "@/lib/chips";
import { defaultTarget } from "@/lib/target";
import type { Answers } from "@/lib/types";
import { judge } from "@/lib/verdict";
import { DecisionCard } from "./DecisionCard";

// 가상의 예시. 결론과 이유는 실제 규칙(judge)에 이 답을 넣어 만든다
const SAMPLE = { name: "울 블렌드 크롭 가디건", mall: "무신사", price: 59000 } as const;
const ANSWERS: Answers = { when: "이번 시즌", similar: "없어요", price: "좀 비싸요", sale: "그래도 갖고 싶어요" };

export function SampleCard() {
  const { verdict, reason, keys } = judge(ANSWERS);

  useEffect(() => {
    trackDecisionViewed(verdict, "sample"); // 예시 카드를 봄 (is_sample=true, 페이지를 한 번 열 때 한 번)
  }, [verdict]);

  return (
    <section className="px-5 pb-6 pt-1">
      <h2 className="text-lg font-extrabold">이렇게 정해 줘요</h2>
      <div className="mt-3">
        <DecisionCard verdict={verdict} reason={reason} note={waitNote(defaultTarget(SAMPLE.price))} chips={answerLabels(ANSWERS)} highlight={highlightOf(keys)} item={SAMPLE} badge="예시" />
      </div>
    </section>
  );
}
