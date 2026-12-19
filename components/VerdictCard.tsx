import { CATEGORY_LABEL, type Category } from "@/lib/category";
import { VERDICT_LABEL, type Verdict } from "@/lib/verdict";
import { verdictCard } from "./ui";

/** 판정 카드: 로고, 카테고리, 판정, 이유, 칩 2개, 카테고리 그림 */
export function VerdictCard({ verdict, category, reason, chips }: { verdict: Verdict; category: Category; reason: string; chips: string[] }) {
  return (
    <div className={`m-pop relative min-h-[202px] overflow-hidden rounded-verdict p-5 ${verdictCard[verdict]}`}>
      {verdict === "안 사도 돼요" ? (
        // 연한 카드에서는 흰 그림이 묻혀서 SVG를 마스크로 쓰고 진한 로즈로 칠한다
        <span
          aria-hidden
          className="m-rise pointer-events-none absolute top-3 right-[7px] h-24 w-[110px] bg-card-buy-to mask-size-[100%_100%]"
          style={{ maskImage: `url(/card-${category}.svg)`, animationDelay: "80ms" }}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/card-${category}.svg`} alt="" className="m-rise pointer-events-none absolute top-3 right-[7px] h-24 w-[110px]" style={{ animationDelay: "80ms" }} />
      )}
      <div className="relative flex items-center justify-between">
        <span className="text-[11px] font-bold">TILDA</span>
        <span className="flex h-[22px] items-center rounded-full bg-[var(--card-chip)] px-[11px] text-xs font-bold">{CATEGORY_LABEL[category]}</span>
      </div>
      <h1 className="relative mt-3 text-[22px] leading-[30px] font-bold">{VERDICT_LABEL[verdict]}</h1>
      <p className="relative mt-2 text-base leading-[21px]">{reason}</p>
      <ul aria-label="내가 고른 답" className="relative mt-4 flex gap-[7px]">
        {chips.map((chip, i) => (
          <li key={chip} style={{ animationDelay: `${200 + i * 100}ms` }} className="m-rise flex h-[26px] items-center rounded-full bg-[var(--card-chip)] px-[11px] text-xs font-bold whitespace-nowrap">
            {chip}
          </li>
        ))}
      </ul>
    </div>
  );
}
