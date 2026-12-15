import { formatPrice } from "@/lib/format";
import { guessKind } from "@/lib/kind";
import type { Mall } from "@/lib/types";
import { VERDICT_LABEL, type Verdict } from "@/lib/verdict";
import { Silhouette } from "./HeroCollage";

const STAMP: Record<Verdict, string> = {
  "지금 사요": "border-brand text-brand",
  기다려요: "border-brand text-brand",
  "안 사도 돼요": "border-ink text-ink",
};

type Props = {
  verdict: Verdict;
  reason: string;
  /** 판정 문장 아래의 짧은 안내 (기다려요의 목표가 설명) */
  note?: string;
  /** 안내 아래의 더 작은 한 줄 (기다려요의 세일 시기) */
  tip?: string;
  chips: string[];
  /** 칩과 같은 순서. true인 칩은 판정을 결정한 답이라 강조한다 */
  highlight?: boolean[];
  item: { name: string; mall: Mall; price: number };
  /** 홈 예시 카드처럼 내 상품이 아닐 때 오른쪽 위에 붙이는 표시 */
  badge?: string;
  /** 결과 화면은 예시 카드보다 도장을 조금 크게 */
  large?: boolean;
  /** 결과 화면의 제목(h1)으로 쓸지 */
  heading?: boolean;
};

/** 홈 예시 카드와 결과 화면이 같이 쓰는 카드. 도장 → 판정 문장 → 내 답 칩 → 상품 줄(작은 썸네일) 순서 */
export function DecisionCard({ verdict, reason, note, tip, chips, highlight, item, badge, large = false, heading = false }: Props) {
  const Stamp = heading ? "h1" : "p";
  return (
    <div className="relative rounded-2xl border border-line p-4">
      {badge && <span className="absolute top-3 right-3 rounded-md bg-soft px-1.5 py-0.5 text-[11px] font-bold text-sub">{badge}</span>}
      <div className={`inline-block -rotate-3 rounded-xl p-0.5 ${large ? "border-4" : "border-[3px]"} ${STAMP[verdict]}`}>
        <Stamp
          className={`rounded-lg border-2 border-dashed border-current font-black whitespace-nowrap ${large ? "px-3.5 py-1.5 text-xl" : "px-2.5 py-1 text-base"}`}
        >
          {VERDICT_LABEL[verdict]}
        </Stamp>
      </div>
      <p className="mt-3 text-lg leading-snug font-bold text-ink">{reason}</p>
      {(note || tip) && (
        <p className="mt-1.5 text-sm text-sub">
          {note}
          {tip && <span className="text-xs"> {tip}</span>}
        </p>
      )}
      <ul aria-label="내가 고른 답" className="mt-2 flex flex-wrap gap-1.5">
        {chips.map((chip, i) => (
          <li key={chip} className={`rounded-full px-2.5 py-1 text-xs font-bold ${highlight?.[i] ? "bg-brand/10 text-[#AD2758]" : "bg-soft text-ink"}`}>
            {chip}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center gap-3 border-t border-line pt-2">
        <Silhouette kind={guessKind(item.name)} className="h-10 w-9 shrink-0 rounded-lg" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{item.name}</p>
          <p className="text-xs text-sub">
            {item.mall} · {formatPrice(item.price)}
          </p>
        </div>
      </div>
    </div>
  );
}
