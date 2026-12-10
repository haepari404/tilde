"use client";

import { useEffect, useState } from "react";
import { trackSampleView } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import type { Answers, Mall } from "@/lib/types";
import { judge, type Verdict } from "@/lib/verdict";
import { BuyLink } from "./BuyLink";
import { Silhouette, type SilhouetteKind } from "./HeroCollage";

// 가상의 예시 데이터. 이유 문구는 실제 결론 규칙(judge)에 이 답을 넣어 만든다
type Sample = { name: string; price: number; mall: Mall; kind: SilhouetteKind; answers: Answers };
const a = (when: Answers["when"], similar: Answers["similar"], price: Answers["price"]): Answers => ({ when, similar, price });

const BUY_NOW: Sample[] = [
  { name: "울 블렌드 크롭 가디건", price: 59000, mall: "무신사", kind: "cardigan", answers: a("이번 주", "없어요", "괜찮아요") },
  { name: "미니 레더 숄더백", price: 112000, mall: "29CM", kind: "bag", answers: a("이번 시즌", "없어요", "괜찮아요") },
  { name: "케이블 라운드 니트", price: 42900, mall: "지그재그", kind: "knit", answers: a("이번 주", "없어요", "괜찮아요") },
  { name: "플레어 미디 스커트", price: 34800, mall: "에이블리", kind: "skirt", answers: a("이번 시즌", "없어요", "괜찮아요") },
];

const WAIT: Sample[] = [
  { name: "싱글 롱 코트", price: 198000, mall: "무신사", kind: "cardigan", answers: a("이번 시즌", "없어요", "세일 기다리는 중") },
  { name: "레더 로우 스니커즈", price: 89000, mall: "29CM", kind: "shoe", answers: a("이번 시즌", "비슷한 게 있어요", "좀 비싸요") },
  { name: "오버핏 반팔 티셔츠", price: 19900, mall: "지그재그", kind: "tee", answers: a("언젠가", "없어요", "괜찮아요") },
  { name: "골지 하프넥 니트", price: 29800, mall: "에이블리", kind: "knit", answers: a("언젠가", "없어요", "좀 비싸요") },
  { name: "캔버스 토트백", price: 39000, mall: "29CM", kind: "bag", answers: a("이번 시즌", "없어요", "세일 기다리는 중") },
];

const SKIP: Sample[] = [
  { name: "베이직 라운드 니트", price: 45000, mall: "무신사", kind: "knit", answers: a("언젠가", "비슷한 게 있어요", "괜찮아요") },
  { name: "새틴 롱 스커트", price: 68000, mall: "지그재그", kind: "skirt", answers: a("언젠가", "비슷한 게 있어요", "괜찮아요") },
  { name: "청키 로퍼", price: 129000, mall: "에이블리", kind: "shoe", answers: a("언젠가", "비슷한 게 있어요", "괜찮아요") },
];

const GROUPS: Record<Verdict, Sample[]> = { "지금 사요": BUY_NOW, 기다려요: WAIT, "안 사도 돼요": SKIP };

let viewed = false; // 페이지를 한 번 열 때 한 번만 측정

export function SampleResult() {
  const [selected, setSelected] = useState<Verdict>("지금 사요");

  useEffect(() => {
    if (viewed) return;
    viewed = true;
    trackSampleView();
  }, []);

  return (
    <section className="px-5 pb-4 pt-1">
      <div role="group" aria-label="결론별 예시 보기" className="grid grid-cols-3 gap-2">
        {(Object.keys(GROUPS) as Verdict[]).map((verdict) => (
          <button
            key={verdict}
            type="button"
            aria-pressed={selected === verdict}
            onClick={() => setSelected(verdict)}
            className={`h-11 rounded-xl border text-xs font-bold ${
              selected === verdict ? "border-ink bg-soft text-ink" : "border-line text-sub"
            }`}
          >
            {verdict} {GROUPS[verdict].length}
          </button>
        ))}
      </div>
      <ul className="mt-3 space-y-2">
        {GROUPS[selected].map((item) => (
          <li key={item.name} className="flex gap-3 rounded-2xl border border-line p-3">
            <Silhouette kind={item.kind} className="h-20 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{item.name}</p>
              <p className="text-xs text-sub">{item.mall}</p>
              <p className="mt-1 text-xs font-bold text-[#666]">{judge(item.answers, item.price).reason}</p>
              <div className="flex flex-wrap items-center justify-between">
                <p className="text-base font-extrabold">{formatPrice(item.price)}</p>
                {selected === "지금 사요" && <BuyLink name={item.name} mall={item.mall} price={item.price} isSample />}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
