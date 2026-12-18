"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackDecisionSaved, trackDecisionViewed, trackResultAction } from "@/lib/analytics";
import { judge, rowsFor } from "@/lib/score";
import { loadSaved, saveItem } from "@/lib/saved";
import { goHome } from "@/lib/nav";
import { queueToast } from "@/lib/toast";
import { verdictCode } from "@/lib/tracking";
import type { Answers4, Item, SavedItem } from "@/lib/types";
import { BuyLink } from "./BuyLink";
import { HelpfulRow } from "./HelpfulRow";
import { ResultBody } from "./ResultBody";
import { linkClass, primaryClass } from "./ui";

export function ResultView({ item, answers, decisionId, onRestart, rejudge }: { item: Item; answers: Answers4; decisionId: string; onRestart: () => void; rejudge?: boolean }) {
  const router = useRouter();
  const category = item.category ?? "living";
  const { verdict, reason, chips, score, topKey } = judge(category, answers, item.name);
  const entry = (): SavedItem => ({ ...item, category, answers, qset: 3, reason, chips, decidedAt: Date.now(), verdict: verdictCode(verdict) });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // 이미 목록에 있는 상품을 다시 판단했으면 목록도 새 결론으로 바꾼다
    if (loadSaved().some((s) => s.id === item.id)) saveItem(entry());
    trackDecisionViewed(verdict, { decisionId, answers, rejudge }, { category, score, topKey });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, answers, verdict, decisionId, rejudge]);

  const act = (action: "shop" | "save" | "retry" | "home") => trackResultAction(action, verdict, decisionId, rejudge);

  function save() {
    act("save");
    if (!saveItem(entry())) return setFailed(true);
    trackDecisionSaved(verdictCode(verdict), decisionId, rejudge);
    queueToast("다시 볼 상품에 담았어요");
    router.replace("/saved");
  }

  const shop = (label: string, className: string) => <BuyLink name={item.name} mall={item.mall} label={label} onClick={() => act("shop")} className={className} />;

  return (
    <div className="pb-6">
      <ResultBody item={item} category={category} card={{ verdict, reason, chips, rows: rowsFor(category, answers, item.name) }}>
        {verdict === "지금 사요" && (
          <>
            {shop("쇼핑몰에서 보러 가기", primaryClass)}
            <button type="button" className={linkClass} onClick={save}>
              다시 볼 상품에 담아 두기
            </button>
          </>
        )}
        {verdict === "기다려요" && (
          <>
            <button type="button" className={primaryClass} onClick={save}>
              다시 볼 상품에 담기
            </button>
            {shop("쇼핑몰에서 지금 가격 보기", linkClass)}
          </>
        )}
        {verdict === "안 사도 돼요" && (
          <>
            <button
              type="button"
              className={primaryClass}
              onClick={() => {
                act("retry");
                onRestart();
                goHome(router);
              }}
            >
              다른 상품 물어보기
            </button>
            <button type="button" className={linkClass} onClick={save}>
              그래도 담아 두기
            </button>
          </>
        )}
      </ResultBody>
      {failed && <p className="mt-3 px-5 text-center text-xs text-sub">이 브라우저에서는 저장할 수 없어요. 시크릿 모드인지 확인해주세요.</p>}
      <HelpfulRow key={verdict} verdict={verdict} decisionId={decisionId} rejudge={rejudge} />
    </div>
  );
}
