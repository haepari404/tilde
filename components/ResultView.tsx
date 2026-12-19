"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { trackDecisionSaved, trackDecisionViewed, trackResultAction, type ResultAction } from "@/lib/analytics";
import { judge3, toAnswers3 } from "@/lib/judge3";
import { loadSaved, saveItem } from "@/lib/saved";
import { goHome } from "@/lib/nav";
import { queueToast } from "@/lib/toast";
import type { Answers4, Item, SavedItem } from "@/lib/types";
import { VERDICT_OF } from "@/lib/verdict";
import { BuyLink } from "./BuyLink";
import { ResultBody } from "./ResultBody";
import { linkClass, primaryClass } from "./ui";

export function ResultView({ item, answers, decisionId, onRestart, rejudge }: { item: Item; answers: Answers4; decisionId: string; onRestart: () => void; rejudge?: boolean }) {
  const router = useRouter();
  const category = item.category ?? "living";
  const { verdict: code, reason, chips, rows } = judge3(category, toAnswers3(answers), item.name);
  const verdict = VERDICT_OF[code];
  const entry = (): SavedItem => ({ ...item, category, answers, qset: 3, reason, chips, decidedAt: Date.now(), verdict: code });
  const [failed, setFailed] = useState(false);
  // 담은 것을 버튼에서 잠깐 보여 주고 목록으로 간다
  const [done, setDone] = useState(false);
  const leave = useRef<ReturnType<typeof setTimeout>>(null);
  useEffect(
    () => () => {
      if (leave.current) clearTimeout(leave.current);
    },
    [],
  );

  useEffect(() => {
    // 이미 목록에 있는 상품을 다시 판단했으면 목록도 새 결론으로 바꾼다
    if (loadSaved().some((s) => s.id === item.id)) saveItem(entry());
    trackDecisionViewed(verdict, { decisionId, answers, rejudge }, { category });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, answers, verdict, decisionId, rejudge]);

  const act = (action: ResultAction) => trackResultAction(action, verdict, decisionId, rejudge);

  function save() {
    if (done) return;
    act("save");
    if (!saveItem(entry())) return setFailed(true);
    trackDecisionSaved(code, decisionId, rejudge);
    queueToast("다시 볼 상품에 담았어요");
    setDone(true);
    leave.current = setTimeout(() => router.replace("/saved"), 600);
  }

  const shop = (label: string, className: string) => <BuyLink name={item.name} mall={item.mall} label={label} onClick={() => act("shop")} className={className} />;

  return (
    <div className="pb-6">
      <ResultBody item={item} category={category} card={{ verdict, reason, chips, rows }} onExpand={() => act("expand")}>
        {verdict === "지금 사요" && (
          <>
            {shop("쇼핑몰에서 보러 가기", primaryClass)}
            <button type="button" className={linkClass} onClick={save}>
              {done ? "✓ 담았어요" : "다시 볼 상품에 담아 두기"}
            </button>
          </>
        )}
        {verdict === "기다려요" && (
          <>
            <button type="button" className={primaryClass} onClick={save}>
              {done ? "✓ 담았어요" : "다시 볼 상품에 담기"}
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
              {done ? "✓ 담았어요" : "그래도 담아 두기"}
            </button>
          </>
        )}
      </ResultBody>
      {failed && <p className="mt-3 px-5 text-center text-xs text-sub">이 브라우저에서는 저장할 수 없어요. 시크릿 모드인지 확인해주세요.</p>}
    </div>
  );
}
