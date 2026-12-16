"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackDecisionSaved, trackDecisionViewed, trackRecheckAnswered, trackResultAction } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { guessKind } from "@/lib/kind";
import { goHome } from "@/lib/nav";
import { recheckCard, recheckSaved, type RecheckAnswer } from "@/lib/recheck";
import { isV2, saveItem } from "@/lib/saved";
import { mallLabel } from "@/lib/search";
import type { SavedItem } from "@/lib/types";
import { HelpfulRow } from "./HelpfulRow";
import { QuestionBand } from "./QuestionBand";
import { BuyLink } from "./BuyLink";
import { DecisionCard } from "./DecisionCard";
import { Silhouette } from "./HeroCollage";
import { BottomBar, primaryClass } from "./ui";

const optionClass = "flex h-16 w-full items-center justify-center rounded-2xl border border-line text-base font-bold";

/**
 * 목표가가 있는 기다려요 상품을 다시 판단한다. 저장된 답은 그대로 쓰고 가격 상황만 한 번 묻는다
 * 내려갔어요 → 지금 사요, 그대로예요 → 기다려요 유지, 확인하러 갈래요 → 결과 없이 쇼핑몰 (이 화면에 남는다)
 */
export function RecheckView({ item, decisionId, onRestart }: { item: SavedItem & { targetPrice: number }; decisionId: string; onRestart: () => void }) {
  const router = useRouter();
  const [answer, setAnswer] = useState<RecheckAnswer | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!answer) return;
    const card = recheckCard(item, answer);
    // 내려갔어요는 지금 사요로, 그대로예요는 저장 시각만 갱신한다 (그대로예요는 새로 저장하는 게 아니라 decision_saved를 보내지 않는다)
    const ok = saveItem(recheckSaved(item, answer, Date.now()));
    setSaved(ok);
    // 새 질문으로 저장한 상품이면 category와 question_set을 붙인다 (점수는 저장 시점의 것이라 다시 보내지 않는다)
    trackDecisionViewed(card.verdict, { decisionId, answers: item.answers, rejudge: true }, isV2(item) ? { category: item.category } : undefined);
    if (answer === "dropped" && ok) trackDecisionSaved("buy", decisionId, true);
  }, [answer, item, decisionId]);

  if (!answer) {
    return (
      <div className="px-5 pt-2">
        <QuestionBand />
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-soft p-2">
          <Silhouette kind={guessKind(item.name)} className="h-10 w-9 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{item.name}</p>
            <p className="text-xs text-sub">
              {item.mall} · {formatPrice(item.price)}
            </p>
          </div>
        </div>
        <h1 className="text-2xl font-extrabold">지금 가격은 어때요?</h1>
        <p className="mt-2 text-sm text-sub">목표가는 {formatPrice(item.targetPrice)}이었어요</p>
        <div className="mt-6 space-y-3">
          <button
            type="button"
            className={optionClass}
            onClick={() => {
              trackRecheckAnswered(decisionId, "dropped");
              setAnswer("dropped");
            }}
          >
            목표가 이하로 내려갔어요
          </button>
          <button
            type="button"
            className={optionClass}
            onClick={() => {
              trackRecheckAnswered(decisionId, "same");
              setAnswer("same");
            }}
          >
            아직 그대로예요
          </button>
          {/* 결과 없이 쇼핑몰로. 새 탭으로 열고 이 화면에 남아서, 확인하고 돌아와 위 둘 중 하나를 고를 수 있다 */}
          <BuyLink
            name={item.name}
            mall={item.mall}
            label="모르겠어요, 확인하러 갈래요"
            onClick={() => trackRecheckAnswered(decisionId, "check")}
            className={optionClass}
          />
          <p className="text-center text-xs text-sub">{mallLabel(item.mall)}은 새 탭으로 열려요. 가격을 보고 돌아와서 골라 주세요</p>
        </div>
      </div>
    );
  }

  const card = recheckCard(item, answer);
  const act = (action: "shop" | "retry" | "home") => trackResultAction(action, card.verdict, decisionId, true);

  return (
    <>
      <div className="px-5 pt-2 pb-2">
        <DecisionCard heading large verdict={card.verdict} reason={card.reason} note={card.note} chips={card.chips} highlight={card.highlight} item={item} />
        <HelpfulRow verdict={card.verdict} decisionId={decisionId} rejudge />
        {answer === "dropped" && saved && <p className="mt-3 text-center text-sm text-sub">다시 볼 상품에서 &apos;지금 사도 괜찮아요&apos;로 바뀌었어요</p>}
      </div>
      <BottomBar>
        {answer === "dropped" ? (
          <>
            <BuyLink name={item.name} mall={item.mall} onClick={() => act("shop")} className={primaryClass} />
            <div className="flex justify-center gap-5">
              <button type="button" className="py-3 text-sm text-sub underline" onClick={() => { act("retry"); onRestart(); }}>
                하나 더 해보기
              </button>
              <button type="button" className="py-3 text-sm text-sub underline" onClick={() => { act("home"); goHome(router); }}>
                홈으로
              </button>
            </div>
          </>
        ) : (
          <>
            <button type="button" className={primaryClass} onClick={() => { act("home"); goHome(router); }}>
              홈으로
            </button>
            <div className="flex justify-center gap-5">
              <BuyLink name={item.name} mall={item.mall} onClick={() => act("shop")} className="inline-block py-3 text-sm text-sub underline" />
              <button type="button" className="py-3 text-sm text-sub underline" onClick={() => { act("retry"); onRestart(); }}>
                하나 더 해보기
              </button>
            </div>
          </>
        )}
      </BottomBar>
    </>
  );
}
