import type { Answers } from "./types.ts";

export type Verdict = "지금 사요" | "기다려요" | "안 사도 돼요";
type Key = keyof Answers;
/** keys는 판정을 결정한 질문. 결과 화면에서 그 답의 칩을 강조한다 */
type Result = { verdict: Verdict; reason: string; keys: Key[] };

// 위에서부터 처음 맞는 규칙을 적용한다 (PRD 6장). "안 사도 돼요"는 이유가 분명한 첫 규칙뿐, 애매하면 "기다려요"
// 이유 문장은 답을 다시 읽지 않고, 왜 그렇게 판단했는지의 원칙을 말한다. 가격·목표가는 화면의 다른 영역이 보여 주므로 넣지 않는다
export const RULES: (Result & { when: (a: Answers) => boolean })[] = [
  {
    when: (a) => a.sale === "세일이라 끌리는 거예요" && a.similar === "비슷한 게 있어요",
    verdict: "안 사도 돼요",
    keys: ["similar", "sale"],
    reason: "비슷한 게 있는데 세일이라 끌리는 거라면, 없어도 괜찮아요",
  },
  {
    when: (a) => a.sale === "세일이라 끌리는 거예요" && a.when === "언젠가",
    verdict: "안 사도 돼요",
    keys: ["when", "sale"],
    reason: "급하지 않은데 세일이라 끌린다면, 세일이 끝나면 마음도 식어요",
  },
  {
    when: (a) => a.sale === "세일이라 끌리는 거예요" && a.when === "이번 시즌",
    verdict: "기다려요",
    keys: ["sale"],
    reason: "세일 때문에 끌린다면, 다음 세일까지 기다려도 늦지 않아요",
  },
  {
    when: (a) => a.when === "언젠가" && a.similar === "비슷한 게 있어요",
    verdict: "안 사도 돼요",
    keys: ["when", "similar"],
    reason: "급하지 않고 비슷한 것도 있으니, 없어도 아쉽지 않을 거예요",
  },
  {
    when: (a) => a.when === "언젠가" && a.similar === "없어요" && a.price === "괜찮아요" && a.sale === "그래도 갖고 싶어요",
    verdict: "지금 사요",
    keys: ["when", "sale"],
    reason: "오래 눈에 밟히고 세일이 없어도 갖고 싶다면, 진짜 마음이에요",
  },
  {
    when: (a) => a.similar === "비슷한 게 있어요" && a.price === "좀 비싸요",
    verdict: "기다려요",
    keys: ["similar", "price"],
    reason: "비슷한 게 있으니 서두를 이유가 없어요. 가격이 내려오면 다시 봐요",
  },
  {
    when: (a) => a.when === "언젠가" && a.price === "좀 비싸요",
    verdict: "기다려요",
    keys: ["when", "price"],
    reason: "급하지 않은데 가격이 걸린다면, 내려올 때 사는 게 마음 편해요",
  },
  {
    when: (a) => a.when === "이번 주" && a.similar === "없어요" && a.price === "좀 비싸요",
    verdict: "지금 사요",
    keys: ["when", "similar"],
    reason: "바로 쓸 거라면, 기다리는 동안 못 쓰는 게 더 아까워요",
  },
  {
    when: (a) => a.price === "좀 비싸요",
    verdict: "기다려요",
    keys: ["price"],
    reason: "이번 시즌에 쓸 거라 시간이 있어요. 가격이 내려오길 기다려 봐요",
  },
  {
    when: (a) => a.similar === "비슷한 게 있어요",
    verdict: "기다려요",
    keys: ["similar"],
    reason: "가진 걸 먼저 써 보면, 정말 필요한지 알 수 있어요",
  },
];

export const DEFAULT: Result = { verdict: "지금 사요", keys: [], reason: "쓸 데가 있고 겹치지 않고 가격도 괜찮아요. 미룰 이유가 없어요" };

/** 화면에 보이는 판정 글자. 내부 값(Verdict)과 이벤트 값(buy/wait/skip)은 그대로 두고 말투만 바꾼다 */
export const VERDICT_LABEL: Record<Verdict, string> = {
  "지금 사요": "지금 사도 괜찮아요",
  기다려요: "조금 기다려도 괜찮아요",
  "안 사도 돼요": "안 사도 괜찮아요",
};

/** 측정 이벤트에 보내는 값 */
export const verdictKey = (verdict: Verdict) =>
  ({ "지금 사요": "buy", 기다려요: "wait", "안 사도 돼요": "skip" })[verdict];

export function judge(answers: Answers): Result {
  const { verdict, reason, keys } = RULES.find((r) => r.when(answers)) ?? DEFAULT;
  return { verdict, reason, keys };
}
