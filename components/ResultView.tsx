"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackDecisionSaved, trackDecisionViewed, trackResultAction } from "@/lib/analytics";
import { chipsFor, highlightKeys, waitNote } from "@/lib/chips";
import { judge2 } from "@/lib/score";
import { DEFAULT_PERCENT, discountTarget, nearestPercent } from "@/lib/target";
import type { AnswersV2, Item } from "@/lib/types";
import { loadSaved, removeSaved, saveItem } from "@/lib/saved";
import { BuyLink } from "./BuyLink";
import { DecisionCard } from "./DecisionCard";
import { HelpfulRow } from "./HelpfulRow";
import { mallLabel } from "@/lib/search";
import { goHome } from "@/lib/nav";
import { queueToast } from "@/lib/toast";
import { TargetSlider } from "./TargetSlider";
import { BottomBar, primaryClass } from "./ui";

export function ResultView({ item, answers, decisionId, onRestart, rejudge }: { item: Item; answers: AnswersV2; decisionId: string; onRestart: () => void; rejudge?: boolean }) {
  const router = useRouter();
  const [percent, setPercent] = useState(() => {
    const previous = loadSaved().find((w) => w.id === item.id)?.targetPrice;
    return previous === undefined ? DEFAULT_PERCENT : nearestPercent(previous, item.price);
  });
  const target = discountTarget(item.price, percent);
  const savings = item.price - target;
  const category = item.category ?? "etc";
  const { verdict, reason, keys, score, valueScore, topKey } = judge2(category, item.price, answers);
  // 저장할 새 상품: 답은 코드로, 이유와 강조는 저장 시점의 것을 함께 담는다 (목록·저장 결과는 다시 계산하지 않는다)
  const base = { ...item, category, answers, qset: 2 as const, reason, keys };
  const [saved, setSaved] = useState<"no" | "yes" | "failed">("no");
  const [bought, setBought] = useState(false);

  useEffect(() => {
    // "지금 사요"는 결론이 나오면 바로 담는다. "기다려요"는 버튼을 눌러야 저장한다
    // 목록에 있던 상품의 결론이 바뀌면 이전 항목은 뺀다
    const current = loadSaved().find((s) => s.id === item.id);
    if (verdict === "지금 사요") {
      const same = current?.verdict === "buy" && current.qset === 2 && JSON.stringify(current.answers) === JSON.stringify(answers) && current.reason === reason;
      const savedNow = !same && saveItem({ ...base, decidedAt: Date.now(), verdict: "buy" });
      setBought(same || savedNow);
      if (savedNow) trackDecisionSaved("buy", decisionId, rejudge); // 실제로 저장에 성공했을 때만
    } else if (verdict === "안 사도 돼요" || current?.verdict === "buy") {
      removeSaved(item.id);
    }

    trackDecisionViewed(verdict, { decisionId, answers, rejudge }, { category, score, valueScore, topKey }); // 같은 판단·같은 답이면 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, answers, verdict, decisionId, rejudge, reason]);

  const act = (action: "shop" | "save" | "retry" | "home") => trackResultAction(action, verdict, decisionId, rejudge);

  function slide(next: number) {
    setPercent(next);
    setSaved("no");
  }

  function save() {
    const ok = saveItem({ ...base, decidedAt: Date.now(), verdict: "wait", targetPrice: target });
    setSaved(ok ? "yes" : "failed");
    if (!ok) return;
    trackDecisionSaved("wait", decisionId, rejudge);
    // 토스트는 홈에 도착한 뒤에 뜬다. 입력·질문·결과 화면은 방문 기록에 남지 않는다
    queueToast("다시 볼 상품에 담았어요");
    goHome(router);
  }

  return (
    <>
      <div className="px-5 pt-2 pb-2">
        <DecisionCard
          heading
          large
          verdict={verdict}
          reason={verdict === "안 사도 돼요" ? `${reason}. ${item.mall === "기타" ? "저장해둔 곳에서" : `${item.mall} 찜에서`} 지워도 괜찮아요` : reason}
          note={verdict === "기다려요" ? waitNote(target) : undefined}
          chips={chipsFor(category, answers)}
          highlight={highlightKeys(keys)}
          item={item}
        />

        <HelpfulRow key={verdict} verdict={verdict} decisionId={decisionId} rejudge={rejudge} />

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
            {verdict === "기다려요" && (
              <BuyLink
                name={item.name}
                mall={item.mall}
                onClick={() => act("shop")}
                label={`${mallLabel(item.mall)}에서 지금 가격 보기`}
                className="inline-block py-3 text-sm text-sub underline"
              />
            )}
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
