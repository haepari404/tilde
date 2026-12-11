"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackDecisionSaved, trackDecisionViewed, trackResultAction } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { guessKind, type Kind } from "@/lib/kind";
import { answerLabels } from "@/lib/chips";
import { DEFAULT_PERCENT, discountTarget, nearestPercent } from "@/lib/target";
import type { Answers, Item } from "@/lib/types";
import { judge, type Verdict } from "@/lib/verdict";
import { loadSaved, removeSaved, saveItem } from "@/lib/saved";
import { BuyLink } from "./BuyLink";
import { CREAM, INK, Piece, RoughFilter, Silhouette, SPARKLE } from "./HeroCollage";
import { mallLabel } from "@/lib/search";
import { goHome } from "@/lib/nav";
import { queueToast } from "@/lib/toast";
import { TargetSlider } from "./TargetSlider";
import { BottomBar, primaryClass } from "./ui";

const STAMP: Record<Verdict, string> = {
  "지금 사요": "border-brand text-brand",
  기다려요: "border-brand text-brand",
  "안 사도 돼요": "border-ink text-ink",
};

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

export function ResultView({ item, answers, decisionId, onRestart }: { item: Item; answers: Answers; decisionId: string; onRestart: () => void }) {
  const router = useRouter();
  const kind = guessKind(item.name);
  const [percent, setPercent] = useState(() => {
    const previous = loadSaved().find((w) => w.id === item.id)?.targetPrice;
    return previous === undefined ? DEFAULT_PERCENT : nearestPercent(previous, item.price);
  });
  const target = discountTarget(item.price, percent);
  const savings = item.price - target;
  const { verdict, reason } = judge(answers);
  const [saved, setSaved] = useState<"no" | "yes" | "failed">("no");
  const [bought, setBought] = useState(false);

  useEffect(() => {
    // "지금 사요"는 결론이 나오면 바로 담는다. "기다려요"는 버튼을 눌러야 저장한다
    // 목록에 있던 상품의 결론이 바뀌면 이전 항목은 뺀다
    const current = loadSaved().find((s) => s.id === item.id);
    if (verdict === "지금 사요") {
      const same = current?.verdict === "buy" && JSON.stringify(current.answers) === JSON.stringify(answers);
      const savedNow = !same && saveItem({ ...item, answers, decidedAt: Date.now(), verdict: "buy" });
      setBought(same || savedNow);
      if (savedNow) trackDecisionSaved("buy", decisionId); // 실제로 저장에 성공했을 때만
    } else if (verdict === "안 사도 돼요" || current?.verdict === "buy") {
      removeSaved(item.id);
    }

    trackDecisionViewed(verdict, { decisionId, answers }); // 같은 판단·같은 답이면 한 번만
  }, [item, answers, verdict, decisionId]);

  const act = (action: "shop" | "save" | "retry" | "home") => trackResultAction(action, verdict, decisionId);

  function slide(next: number) {
    setPercent(next);
    setSaved("no");
  }

  function save() {
    const ok = saveItem({ ...item, answers, decidedAt: Date.now(), verdict: "wait", targetPrice: target });
    setSaved(ok ? "yes" : "failed");
    if (!ok) return;
    trackDecisionSaved("wait", decisionId);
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
          <TargetSlider
            percent={percent}
            target={target}
            savings={savings}
            onChange={slide}
            status={
              saved === "failed"
                ? "이 브라우저에서는 저장할 수 없어요. 시크릿 모드인지 확인해주세요."
                : saved === "yes"
                  ? "저장했어요. 홈의 다시 볼 상품에서 볼 수 있어요"
                  : "알림은 없어요. 저장하면 다음에 들어올 때 보여드려요"
            }
          />
        )}

        {verdict === "지금 사요" && bought && (
          <p className="mt-3 text-center text-sm text-sub">다시 볼 상품에 담았어요. 홈에서 볼 수 있어요</p>
        )}

      </div>

      <BottomBar>
        {verdict === "지금 사요" && (
          <BuyLink name={item.name} mall={item.mall} onClick={() => act("shop")} className={primaryClass} />
        )}
        {verdict === "기다려요" && (
          <button
            type="button"
            className={primaryClass}
            disabled={saved === "yes"}
            onClick={() => {
              act("save");
              save();
            }}
          >
            {saved === "yes" ? "저장했어요" : "목표가로 저장하기"}
          </button>
        )}
        {verdict === "안 사도 돼요" ? (
          <>
            <button
              type="button"
              className={primaryClass}
              onClick={() => {
                act("retry");
                onRestart();
              }}
            >
              다른 상품 고민하기
            </button>
            <div className="text-center">
              <BuyLink
                name={item.name}
                mall={item.mall}
                onClick={() => act("shop")}
                label={`그래도 ${mallLabel(item.mall)}에서 보기`}
                className="inline-block py-3 text-sm text-sub underline"
              />
            </div>
          </>
        ) : (
          <div className="flex justify-center gap-5">
            <button
              type="button"
              onClick={() => {
                act("retry");
                onRestart();
              }}
              className="py-3 text-sm text-sub underline"
            >
              하나 더 해보기
            </button>
            {verdict === "지금 사요" && (
              <button
                type="button"
                onClick={() => {
                  act("home");
                  goHome(router);
                }}
                className="py-3 text-sm text-sub underline"
              >
                홈으로
              </button>
            )}
          </div>
        )}
      </BottomBar>
    </>
  );
}
