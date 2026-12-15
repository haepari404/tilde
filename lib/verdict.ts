import type { Answers } from "./types.ts";

export type Verdict = "지금 사요" | "기다려요" | "안 사도 돼요";
type Result = { verdict: Verdict; reason: string };

// 위에서부터 처음 맞는 규칙을 적용한다 (PRD 6장). "안 사도 돼요"는 이유가 분명한 첫 규칙뿐, 애매하면 "기다려요"
const RULES: { when: (a: Answers) => boolean; verdict: Verdict }[] = [
  { when: (a) => a.when === "언젠가" && a.similar === "비슷한 게 있어요", verdict: "안 사도 돼요" },
  { when: (a) => a.similar === "비슷한 게 있어요" && a.price === "좀 비싸요", verdict: "기다려요" },
  { when: (a) => a.when === "언젠가" && a.price === "좀 비싸요", verdict: "기다려요" },
  { when: (a) => a.when === "이번 주" && a.similar === "없어요" && a.price === "좀 비싸요", verdict: "지금 사요" },
  { when: (a) => a.when === "언젠가", verdict: "기다려요" },
  { when: (a) => a.price === "좀 비싸요", verdict: "기다려요" },
  { when: (a) => a.similar === "비슷한 게 있어요", verdict: "기다려요" },
];

type Row = [Answers["when"], Answers["similar"], Answers["price"], string];

// 답 12가지 조합별 이유 문장 (PRD 6장). 결과를 정한 핵심 이유만 짧게. 가격·목표가는 화면의 다른 영역이 보여 주므로 넣지 않는다
const REASON_ROWS: Row[] = [
  ["이번 주", "없어요", "괜찮아요", "바로 쓸 데가 있고 겹치는 것도 없어요. 지금 사도 괜찮아요"],
  ["이번 주", "없어요", "좀 비싸요", "바로 쓸 거라면, 기다리는 동안 못 쓰는 게 더 아까워요"],
  ["이번 주", "비슷한 게 있어요", "괜찮아요", "쓸 데는 있지만 비슷한 게 이미 있어요. 먼저 가진 걸 써보고 정해요"],
  ["이번 주", "비슷한 게 있어요", "좀 비싸요", "비슷한 게 있는데 가격도 부담되니, 조금 더 지켜봐요"],
  ["이번 시즌", "없어요", "괜찮아요", "이번 시즌에 쓸 것 같고 겹치는 것도 없어요. 지금 사도 괜찮아요"],
  ["이번 시즌", "없어요", "좀 비싸요", "이번 시즌에 쓸 것 같지만 가격이 부담돼요. 조금 더 지켜봐요"],
  ["이번 시즌", "비슷한 게 있어요", "괜찮아요", "비슷한 게 이미 있어요. 먼저 가진 걸 써보고 정해요"],
  ["이번 시즌", "비슷한 게 있어요", "좀 비싸요", "비슷한 게 있는데 가격도 부담되니, 조금 더 지켜봐요"],
  ["언젠가", "없어요", "괜찮아요", "자꾸 눈에 밟히지만 급하진 않아요. 조금 더 지켜봐요"],
  ["언젠가", "없어요", "좀 비싸요", "자꾸 눈에 밟히지만 가격이 부담되니, 조금 더 지켜봐요"],
  ["언젠가", "비슷한 게 있어요", "괜찮아요", "비슷한 게 이미 있으니 이번엔 안 사도 돼요"],
  ["언젠가", "비슷한 게 있어요", "좀 비싸요", "비슷한 게 있고 가격도 부담되니 안 사도 돼요"],
];

export const REASONS = new Map(REASON_ROWS.map(([w, s, p, text]) => [`${w}|${s}|${p}`, text]));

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
  const verdict = RULES.find((r) => r.when(answers))?.verdict ?? "지금 사요";
  return { verdict, reason: REASONS.get(`${answers.when}|${answers.similar}|${answers.price}`) ?? "" };
}
