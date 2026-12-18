export type Verdict = "지금 사요" | "기다려요" | "안 사도 돼요";

/** 화면에 보이는 판정 글자. 내부 값(Verdict)과 이벤트 값(buy/wait/skip)은 그대로 두고 말투만 바꾼다 */
export const VERDICT_LABEL: Record<Verdict, string> = {
  "지금 사요": "지금 사도 괜찮아요",
  기다려요: "조금 기다려도 괜찮아요",
  "안 사도 돼요": "안 사도 괜찮아요",
};

/** 측정 이벤트에 보내는 값 */
export const verdictKey = (verdict: Verdict) =>
  ({ "지금 사요": "buy", 기다려요: "wait", "안 사도 돼요": "skip" })[verdict];

/** 저장·측정 값(buy/wait/skip) → 화면 판정 */
export const VERDICT_OF = { buy: "지금 사요", wait: "기다려요", skip: "안 사도 돼요" } as const;
