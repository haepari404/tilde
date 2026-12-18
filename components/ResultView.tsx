"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackDecisionSaved, trackDecisionViewed, trackResultAction } from "@/lib/analytics";
import { judge2 } from "@/lib/score";
import { DEFAULT_PERCENT, discountTarget, nearestPercent } from "@/lib/target";
import { guessKind } from "@/lib/kind";
import { VERDICT_LABEL } from "@/lib/verdict";
import type { AnswersV2, Item } from "@/lib/types";
import { loadSaved, removeSaved, saveItem } from "@/lib/saved";
import { BuyLink } from "./BuyLink";
import { Silhouette } from "./HeroCollage";
import { HelpfulRow } from "./HelpfulRow";
import { mallLabel } from "@/lib/search";
import { goHome } from "@/lib/nav";
import { queueToast } from "@/lib/toast";
import { BottomBar, primaryClass, verdictTone } from "./ui";

export function ResultView({ item, answers, decisionId, onRestart, rejudge }: { item: Item; answers: AnswersV2; decisionId: string; onRestart: () => void; rejudge?: boolean }) {
  const router = useRouter();
  // 슬라이더가 없어서 목표가는 기본값(15% 내린 값)을 쓰고, 예전에 저장한 목표가가 있으면 그 위치를 이어 간다
  const [percent] = useState(() => {
    const previous = loadSaved().find((w) => w.id === item.id)?.targetPrice;
    return previous === undefined ? DEFAULT_PERCENT : nearestPercent(previous, item.price);
  });
  const target = discountTarget(item.price, percent);
  const category = item.category ?? "etc";
  const { verdict, reason, keys, score, valueScore, topKey } = judge2(category, item.price, answers, item.name);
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

  function save() {
    const ok = saveItem({ ...base, decidedAt: Date.now(), verdict: "wait", targetPrice: target });
    setSaved(ok ? "yes" : "failed");
    if (!ok) return;
    trackDecisionSaved("wait", decisionId, rejudge);
    // 토스트는 홈에 도착한 뒤에 뜬다. 입력·질문·결과 화면은 방문 기록에 남지 않는다
    queueToast("다시 볼 상품에 담았어요");
    goHome(router);
  }

  // 이유 문장은 쉼표 뒤(결론) 한 구절만 마젠타로 강조한다
  const comma = reason.indexOf(", ");
  const lead = comma < 0 ? "" : reason.slice(0, comma + 2);
  const accent = comma < 0 ? reason : reason.slice(comma + 2);
  const now = new Date();

  return (
    <>
      <div className="px-5 pt-1 pb-2">
        <h1 className="text-2xl leading-[1.28] font-black">이 상품, 이렇게 봤어요.</h1>
        <p className="mt-2 text-base leading-normal text-sub">
          {lead}
          <strong className="font-bold text-pink">{accent}</strong>
        </p>

        {/* 기울어진 카드 한 장: 그림, 작은 라벨, 판정 한 줄, 날짜 */}
        <div className="mt-6 -rotate-3 rounded-2xl border border-line bg-surface px-5 pt-5 pb-[22px] text-center">
          <Silhouette kind={guessKind(item.name)} className="h-[280px] w-full rounded-xl" />
          <p className="mt-3 truncate text-xs text-sub">
            {item.name} · {item.mall}
          </p>
          <p className={`mt-3 text-2xl leading-snug font-bold ${verdictTone[verdict]}`}>{VERDICT_LABEL[verdict]}.</p>
          <p className="mt-3 text-sm text-sub">
            {verdict === "기다려요" ? "이틀 뒤 다시 물어봐요" : `${now.getMonth() + 1}월 ${now.getDate()}일에 정했어요`}
          </p>
        </div>

        <HelpfulRow key={verdict} verdict={verdict} decisionId={decisionId} rejudge={rejudge} />

        {verdict === "기다려요" && saved === "failed" && (
          <p className="mt-3 text-center text-sm text-sub">이 브라우저에서는 저장할 수 없어요. 시크릿 모드인지 확인해주세요.</p>
        )}
        {verdict === "지금 사요" && bought && (
          <p className="mt-3 text-center text-sm text-sub">다시 볼 상품에 담았어요. 홈에서 볼 수 있어요</p>
        )}
      </div>

      <BottomBar>
        {verdict === "지금 사요" && (
          <BuyLink name={item.name} mall={item.mall} label={`${mallLabel(item.mall)}에서 보러 가기`} onClick={() => act("shop")} className={primaryClass} />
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
            {saved === "yes" ? "담았어요" : "다시 볼 상품에 담기"}
          </button>
        )}
        {verdict === "안 사도 돼요" && (
          <button
            type="button"
            className={primaryClass}
            onClick={() => {
              act("retry");
              onRestart();
            }}
          >
            다른 상품 물어보기
          </button>
        )}
      </BottomBar>
    </>
  );
}
