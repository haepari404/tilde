import type { Category } from "@/lib/category";
import { groupLabel, groupOf } from "@/lib/group";
import { VERDICT_LABEL, type Verdict } from "@/lib/verdict";
import { verdictCard } from "./ui";

/** 판정 카드: 로고, 카테고리, 판정, 이유, 칩 2개, 카테고리 그림 */
export function VerdictCard({ verdict, category, reason, chips }: { verdict: Verdict; category: Category; reason: string; chips: string[] }) {
  return (
    <div className={`relative min-h-[202px] overflow-hidden rounded-verdict p-5 ${verdictCard[verdict]}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/card-${groupOf(category)}.svg`} alt="" className="pointer-events-none absolute top-3 right-[7px] h-24 w-[110px]" />
      <div className="relative flex items-center justify-between">
        <span className="text-xs font-bold">TILDA</span>
        <span className="rounded-full bg-[var(--card-chip)] px-[11px] py-0.5 text-xs font-bold">{groupLabel(category)}</span>
      </div>
      <h1 className="relative mt-3 text-2xl font-bold">{VERDICT_LABEL[verdict]}</h1>
      <p className="relative mt-2 text-base">{reason}</p>
      <ul aria-label="내가 고른 답" className="relative mt-4 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li key={chip} className="rounded-full bg-[var(--card-chip)] px-[11px] py-1 text-xs font-bold">
            {chip}
          </li>
        ))}
      </ul>
    </div>
  );
}
