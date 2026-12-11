"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackResultView } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { guessKind, type Kind } from "@/lib/kind";
import { answerLabels } from "@/lib/chips";
import { DEFAULT_PERCENT, discountTarget, MAX_PERCENT, MIN_PERCENT, nearestPercent, PERCENT_STEP } from "@/lib/target";
import type { Answers, Item } from "@/lib/types";
import { judge, type Verdict } from "@/lib/verdict";
import { loadSaved, removeSaved, saveItem } from "@/lib/saved";
import { BuyLink } from "./BuyLink";
import { CREAM, INK, Piece, RoughFilter, Silhouette, SPARKLE } from "./HeroCollage";
import { mallLabel } from "@/lib/search";
import { goHome } from "@/lib/nav";
import { queueToast } from "@/lib/toast";
import { BottomBar, primaryClass } from "./ui";

const STAMP: Record<Verdict, string> = {
  "지금 사요": "border-brand text-brand",
  기다려요: "border-brand text-brand",
  "안 사도 돼요": "border-ink text-ink",
};

// 뒤로 갔다가 같은 결론을 다시 봐도 한 번만 측정
const tracked = new Set<string>();

function StampCard({ kind, verdict }: { kind: Kind; verdict: Verdict }) {
  return (
    <div className="relative h-[28dvh] max-h-60 min-h-44 overflow-hidden rounded-3xl" style={{ background: CREAM }}>
      <svg viewBox="-100 -65 200 130" aria-hidden className="h-full w-full">
        <defs>
          <RoughFilter />
        </defs>
        <Piece kind={kind} transform="translate(-6 -10) rotate(-5) scale(1.04)" />
        <g fill={INK}>
          <path d={SPARKLE} transform="translate(-76 -38) scale(0.9)" />
          <path d={SPARKLE} transform="translate(72 -22) scale(0.6)" />
          <path d={SPARKLE} transform="translate(-66 34) scale(0.5)" />
          <path d={SPARKLE} transform="translate(80 40) scale(0.8)" />
        </g>
      </svg>
      <div className="absolute right-3 bottom-3">
        <div className={`-rotate-8 rounded-2xl border-4 bg-white/95 p-1 shadow-lg ${STAMP[verdict]}`}>
          <h1 className="rounded-lg border-2 border-dashed border-current px-3 py-1.5 text-2xl font-black whitespace-nowrap">
            {verdict}
          </h1>
        </div>
      </div>
    </div>
  );
}

export function ResultView({ item, answers, onRestart }: { item: Item; answers: Answers; onRestart: () => void }) {
  const router = useRouter();
  const kind = guessKind(item.name);
  const [percent, setPercent] = useState(() => {
    const previous = loadSaved().find((w) => w.id === item.id)?.targetPrice;
    return previous === undefined ? DEFAULT_PERCENT : nearestPercent(previous, item.price);
  });
  const target = discountTarget(item.price, percent);
  const savings = item.price - target;
  // 이유 문장의 가격은 아래 목표가(−/+, 칩)와 항상 같다
  const { verdict, reason } = judge(answers, item.price, target);
  const [saved, setSaved] = useState<"no" | "yes" | "failed">("no");
  const [bought, setBought] = useState(false);

  useEffect(() => {
    // "지금 사요"는 결론이 나오면 바로 담는다. "기다려요"는 버튼을 눌러야 저장한다
    // 목록에 있던 상품의 결론이 바뀌면 이전 항목은 뺀다
    const current = loadSaved().find((s) => s.id === item.id);
    if (verdict === "지금 사요") {
      const same = current?.verdict === "buy" && JSON.stringify(current.answers) === JSON.stringify(answers);
      setBought(same || saveItem({ ...item, answers, decidedAt: Date.now(), verdict: "buy" }));
    } else if (verdict === "안 사도 돼요" || current?.verdict === "buy") {
      removeSaved(item.id);
    }

    const key = JSON.stringify([item, answers]);
    if (tracked.has(key)) return;
    tracked.add(key);
    trackResultView({ verdict, mall: item.mall, price: item.price });
  }, [item, answers, verdict]);

  function slide(next: number) {
    setPercent(next);
    setSaved("no");
  }

  function save() {
    const ok = saveItem({ ...item, answers, decidedAt: Date.now(), verdict: "wait", targetPrice: target });
    setSaved(ok ? "yes" : "failed");
    if (!ok) return;
    // 토스트는 홈에 도착한 뒤에 뜬다. 입력·질문·결과 화면은 방문 기록에 남지 않는다
    queueToast("다시 볼 상품에 담았어요");
    goHome(router);
  }

  return (
    <>
      <div className="px-5 pt-2 pb-2">
        <StampCard kind={kind} verdict={verdict} />
        <div className="mt-3 rounded-2xl border border-line p-3">
          <div className="flex items-center gap-3">
            <Silhouette kind={kind} className="h-18 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <p className="font-bold break-words">{item.name}</p>
              <p className="text-sm text-sub">{item.mall}</p>
              <p className="text-lg font-extrabold">{formatPrice(item.price)}</p>
            </div>
          </div>
          <p className="mt-3 text-sm font-bold text-[#666]">
            {verdict === "안 사도 돼요" ? `${reason}. ${item.mall === "기타" ? "저장해둔 곳에서" : `${item.mall} 찜에서`} 지워도 괜찮아요` : reason}
          </p>
          <ul aria-label="내가 고른 답" className="mt-2 flex flex-wrap gap-1.5">
            {answerLabels(answers)
              .filter((_, i) => !(verdict === "안 사도 돼요" && i === 2 && answers.price === "세일 기다리는 중"))
              .map((chip) => (
              <li key={chip} className="rounded-full bg-soft px-2.5 py-1 text-xs font-bold text-ink">
                {chip}
              </li>
            ))}
          </ul>
        </div>

        {verdict === "기다려요" && (
          <div className="mt-3 rounded-2xl bg-soft p-4">
            <p aria-live="polite" className="text-center">
              <span className="block text-sm font-bold">
                목표 가격 <span className="text-2xl font-black text-brand">{formatPrice(target)}</span>
              </span>
              <span className="mt-1 block text-xs text-sub">
                지금보다 {percent}%{savings > 0 && ` · ${formatPrice(savings)} 아껴요`}
              </span>
            </p>
            <input
              type="range"
              aria-label="할인율"
              aria-valuetext={`${percent}% 할인, 목표 가격 ${formatPrice(target)}`}
              min={MIN_PERCENT}
              max={MAX_PERCENT}
              step={PERCENT_STEP}
              value={percent}
              onChange={(e) => slide(Number(e.target.value))}
              className="target-slider mt-3"
              style={{ "--fill": `${((percent - MIN_PERCENT) / (MAX_PERCENT - MIN_PERCENT)) * 100}%` } as React.CSSProperties}
            />
            <div className="flex justify-between px-1 text-xs font-bold text-sub">
              <span>{MIN_PERCENT}%</span>
              <span>{MAX_PERCENT}%</span>
            </div>
            <p role="status" className="mt-3 text-center text-xs text-sub">
              {saved === "failed"
                ? "이 브라우저에서는 저장할 수 없어요. 시크릿 모드인지 확인해주세요."
                : saved === "yes"
                  ? "저장했어요. 홈의 다시 볼 상품에서 볼 수 있어요"
                  : "알림은 없어요. 저장하면 다음에 들어올 때 보여드려요"}
            </p>
          </div>
        )}

        {verdict === "지금 사요" && bought && (
          <p className="mt-3 text-center text-sm text-sub">다시 볼 상품에 담았어요. 홈에서 볼 수 있어요</p>
        )}

      </div>

      <BottomBar>
        {verdict === "지금 사요" && (
          <BuyLink name={item.name} mall={item.mall} price={item.price} verdict={verdict} className={primaryClass} />
        )}
        {verdict === "기다려요" && (
          <button type="button" className={primaryClass} disabled={saved === "yes"} onClick={save}>
            {saved === "yes" ? "저장했어요" : "목표가로 저장하기"}
          </button>
        )}
        {verdict === "안 사도 돼요" ? (
          <>
            <button type="button" className={primaryClass} onClick={onRestart}>
              다른 상품 고민하기
            </button>
            <div className="text-center">
              <BuyLink
                name={item.name}
                mall={item.mall}
                price={item.price}
                verdict={verdict}
                label={`그래도 ${mallLabel(item.mall)}에서 보기`}
                className="inline-block py-3 text-sm text-sub underline"
              />
            </div>
          </>
        ) : (
          <div className="flex justify-center gap-5">
            <button type="button" onClick={onRestart} className="py-3 text-sm text-sub underline">
              하나 더 해보기
            </button>
            {verdict === "지금 사요" && (
              <button type="button" onClick={() => goHome(router)} className="py-3 text-sm text-sub underline">
                홈으로
              </button>
            )}
          </div>
        )}
      </BottomBar>
    </>
  );
}
