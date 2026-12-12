"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { trackSavedItemAction, type SavedAction } from "@/lib/analytics";
import { answerLabels, waitNote } from "@/lib/chips";
import { answersOf, loadSaved, removeSaved } from "@/lib/saved";
import { goHome } from "@/lib/nav";
import { mallLabel } from "@/lib/search";
import type { SavedItem } from "@/lib/types";
import { isReturnVisit } from "@/lib/visit";
import { judge } from "@/lib/verdict";
import { BuyLink } from "./BuyLink";
import { DecisionCard } from "./DecisionCard";
import { BottomBar, Logo, primaryClass } from "./ui";

/** 홈의 "다시 볼 상품"에서 누른 상품의 저장된 결과. 새 판단은 만들지 않고, 저장된 답으로 같은 판정과 이유를 보여준다 */
export function SavedResult() {
  const router = useRouter();
  const id = useSearchParams().get("id");
  const [item, setItem] = useState<SavedItem | null | undefined>(undefined);

  useEffect(() => {
    setItem(loadSaved().find((s) => s.id === id) ?? null);
  }, [id]);

  const answers = item ? answersOf(item) : null;
  const decision = answers ? judge(answers) : null;
  const act = (action: SavedAction) => item && trackSavedItemAction(action, isReturnVisit(), item.verdict);

  return (
    <>
      <header className="flex items-center gap-1 px-3 pb-1 pt-[calc(env(safe-area-inset-top)+0.25rem)]">
        <button type="button" aria-label="뒤로 가기" onClick={() => goHome(router)} className="h-11 w-11 text-2xl">
          ‹
        </button>
        <Logo />
      </header>

      {item === undefined ? null : !item || !answers || !decision ? (
        <>
          <p className="px-5 pt-6 text-center font-bold">저장된 상품을 찾을 수 없어요</p>
          <BottomBar>
            <button type="button" className={primaryClass} onClick={() => goHome(router)}>
              홈으로
            </button>
          </BottomBar>
        </>
      ) : (
        <>
          <div className="px-5 pt-2 pb-2">
            <DecisionCard
              heading
              large
              verdict={decision.verdict}
              reason={decision.reason}
              note={item.verdict === "wait" && item.targetPrice !== undefined ? waitNote(item.targetPrice) : undefined}
              chips={answerLabels(answers)}
              item={item}
            />
          </div>

          <BottomBar>
            {item.verdict === "buy" ? (
              <BuyLink name={item.name} mall={item.mall} onClick={() => act("view_shop")} className={primaryClass} />
            ) : (
              <>
                {/* 저장된 결과 화면을 기록에서 바꿔서(replace), 판단 흐름이 홈에서 한 칸만 쌓이게 한다 */}
                <button
                  type="button"
                  className={primaryClass}
                  onClick={() => {
                    act("rejudge");
                    router.replace(`/try?id=${item.id}`);
                  }}
                >
                  다시 판단하기
                </button>
                <div className="text-center">
                  <BuyLink
                    name={item.name}
                    mall={item.mall}
                    onClick={() => act("view_shop")}
                    label={`${mallLabel(item.mall)}에서 보기`}
                    className="inline-block py-3 text-sm text-sub underline"
                  />
                </div>
              </>
            )}
            <div className="text-center">
              <button
                type="button"
                className="py-3 text-sm text-sub underline"
                onClick={() => {
                  act("dismiss");
                  removeSaved(item.id);
                  goHome(router);
                }}
              >
                그만 볼래요
              </button>
            </div>
          </BottomBar>
        </>
      )}
    </>
  );
}
