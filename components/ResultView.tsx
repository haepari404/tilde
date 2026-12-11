"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackResultView } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { guessKind, type Kind } from "@/lib/kind";
import { answerLabels } from "@/lib/chips";
import { clampTarget, defaultTarget, discountTarget, TARGET_STEP } from "@/lib/target";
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

const DISCOUNTS = [10, 20, 30];

const stepClass =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-xl font-bold disabled:text-line";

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
  const [target, setTarget] = useState(() => {
    const previous = loadSaved().find((w) => w.id === item.id)?.targetPrice;
    return previous === undefined ? defaultTarget(item.price) : clampTarget(previous, item.price);
  });
  const [discount, setDiscount] = useState<number | null>(null); // 고른 할인 칩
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

  function adjust(delta: number) {
    setTarget((value) => clampTarget(value + delta, item.price));
    setDiscount(null);
    setSaved("no");
  }

  function pickDiscount(percent: number) {
    setTarget(discountTarget(item.price, percent));
    setDiscount(percent);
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
          <div className="mt-3 rounded-2xl bg-soft p-3">
            <div role="group" aria-label="할인율로 목표 가격 정하기" className="mb-3 grid grid-cols-3 gap-2">
              {DISCOUNTS.map((percent) => (
                <button
                  key={percent}
                  type="button"
                  aria-pressed={discount === percent}
                  onClick={() => pickDiscount(percent)}
                  className={`h-11 rounded-xl border text-sm font-bold ${
                    discount === percent ? "border-ink bg-ink text-white" : "border-line bg-white text-sub"
                  }`}
                >
                  {percent}% 할인
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2">
              <button type="button" aria-label="목표 가격 내리기" className={stepClass} disabled={target <= clampTarget(0, item.price)} onClick={() => adjust(-TARGET_STEP)}>
                −
              </button>
              <p aria-live="polite" className="text-center text-sm font-bold">
                목표 가격 <span className="text-lg font-black text-brand">{formatPrice(target)}</span>
                <span className="block">이하면 사요</span>
              </p>
              <button type="button" aria-label="목표 가격 올리기" className={stepClass} disabled={target >= item.price} onClick={() => adjust(TARGET_STEP)}>
                +
              </button>
            </div>
            <p role="status" className="mt-2 text-center text-xs text-sub">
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
