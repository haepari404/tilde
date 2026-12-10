"use client";

import { useEffect } from "react";
import { trackSampleView } from "@/lib/analytics";
import { answerLabels } from "@/lib/chips";
import { formatPrice } from "@/lib/format";
import type { Answers } from "@/lib/types";
import { judge } from "@/lib/verdict";
import { Silhouette } from "./HeroCollage";

// 가상의 예시. 결론과 이유는 실제 규칙(judge)에 이 답을 넣어 만든다
const SAMPLE = { name: "울 블렌드 크롭 가디건", mall: "무신사", price: 59000 };
const ANSWERS: Answers = { when: "이번 주", similar: "없어요", price: "괜찮아요" };

let viewed = false; // 페이지를 한 번 열 때 한 번만 측정

export function SampleCard() {
  useEffect(() => {
    if (viewed) return;
    viewed = true;
    trackSampleView();
  }, []);

  const { verdict, reason } = judge(ANSWERS, SAMPLE.price);

  return (
    <section className="px-5 pb-6 pt-1">
      <h2 className="text-lg font-extrabold">이렇게 정해 줘요</h2>
      <div className="relative mt-3 rounded-2xl border border-line p-3">
        <span className="absolute top-3 right-3 rounded-md bg-soft px-1.5 py-0.5 text-[11px] font-bold text-sub">예시</span>
        <div className="flex items-center gap-3 pr-10">
          <Silhouette kind="cardigan" className="h-18 w-16 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="font-bold">{SAMPLE.name}</p>
            <p className="text-sm text-sub">{SAMPLE.mall}</p>
            <p className="text-lg font-extrabold">{formatPrice(SAMPLE.price)}</p>
          </div>
        </div>
        <ul aria-label="답한 질문" className="mt-3 space-y-0.5 text-xs text-[#666]">
          {answerLabels(ANSWERS).map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
        <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
          <p className="-rotate-3 rounded-xl border-[3px] border-brand p-0.5 text-brand">
            <span className="block rounded-lg border-2 border-dashed border-current px-2.5 py-1 text-lg font-black whitespace-nowrap">
              {verdict}
            </span>
          </p>
          <p className="min-w-0 text-sm font-bold">{reason}</p>
        </div>
      </div>
    </section>
  );
}
