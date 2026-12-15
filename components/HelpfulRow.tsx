"use client";

import { useState } from "react";
import { trackHelpfulAnswered } from "@/lib/analytics";
import type { Verdict } from "@/lib/verdict";

const buttonClass = "min-h-11 px-1 text-sm text-sub underline";

/** 결과 아래 한 줄 질문. 답하면 고마움 문구로 바뀌고, 같은 판정에는 다시 묻지 않는다 */
export function HelpfulRow({ verdict, decisionId, rejudge }: { verdict: Verdict; decisionId: string; rejudge?: boolean }) {
  const key = `dasibom.helpful.${decisionId}.${verdict}`;
  const [answered, setAnswered] = useState(() => {
    try {
      return sessionStorage.getItem(key) !== null;
    } catch {
      return false;
    }
  });

  function answer(value: "yes" | "no") {
    trackHelpfulAnswered(value, verdict, decisionId, rejudge);
    setAnswered(true);
    try {
      sessionStorage.setItem(key, value);
    } catch {
      // 저장이 안 되면 이 화면에서만 숨긴다
    }
  }

  return (
    <div className="mt-3 flex min-h-11 flex-wrap items-center justify-center gap-x-3 text-sm text-sub" aria-live="polite">
      {answered ? (
        <p>알려 주셔서 고마워요</p>
      ) : (
        <>
          <p>이 결과, 도움이 됐나요?</p>
          <div className="flex gap-x-3">
            <button type="button" className={buttonClass} onClick={() => answer("yes")}>
              도움됐어요
            </button>
            <button type="button" className={buttonClass} onClick={() => answer("no")}>
              저는 다르게 할래요
            </button>
          </div>
        </>
      )}
    </div>
  );
}
