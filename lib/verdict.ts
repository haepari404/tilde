import { formatPrice } from "./format.ts";
import { defaultTarget } from "./target.ts";
import type { Answers } from "./types.ts";

export type Verdict = "지금 사요" | "기다려요" | "안 사도 돼요";
type Result = { verdict: Verdict; reason: string };
type Rule = { when: (a: Answers) => boolean; verdict: Verdict; reason: (price: number, targetPrice: number) => string };

// 위에서부터 처음 맞는 규칙을 적용한다 (PRD 6장). "안 사도 돼요"는 이유가 분명한 첫 규칙뿐, 애매하면 "기다려요"
const RULES: Rule[] = [
  { when: (a) => a.when === "언젠가" && a.similar === "비슷한 게 있어요", verdict: "안 사도 돼요", reason: (p) => `눈에 밟히는 마음은 잠깐일 수 있어요. 비슷한 게 이미 있으니 ${formatPrice(p)}은 아껴도 돼요` },
  { when: (a) => a.similar === "비슷한 게 있어요" && a.price === "좀 비싸요", verdict: "기다려요", reason: (_, t) => `비슷한 게 있어요. ${formatPrice(t)}까지 내려오면 사요` },
  { when: (a) => a.when === "언젠가" && a.price === "좀 비싸요", verdict: "기다려요", reason: (_, t) => `자꾸 눈에 밟히는 중이에요. ${formatPrice(t)}까지 내려오면 사요` },
  { when: (a) => a.price === "세일 기다리는 중", verdict: "기다려요", reason: (_, t) => `${formatPrice(t)}까지 내려오면 사요` },
  { when: (a) => a.when === "언젠가", verdict: "기다려요", reason: (_, t) => `계속 눈에 밟히면 진짜 갖고 싶은 거예요. ${formatPrice(t)}까지 내려오면 사요` },
  { when: (a) => a.price === "좀 비싸요", verdict: "기다려요", reason: (p, t) => `${formatPrice(p)}이 마음에 걸려요. ${formatPrice(t)}까지 지켜봐요` },
  { when: (a) => a.similar === "비슷한 게 있어요", verdict: "기다려요", reason: () => "가진 걸로 충분한지 먼저 써보고, 그래도 필요하면 사요" },
];

/** 측정 이벤트에 보내는 값 */
export const verdictKey = (verdict: Verdict) =>
  ({ "지금 사요": "buy", 기다려요: "wait", "안 사도 돼요": "skip" })[verdict];

/** targetPrice는 목표가 화면의 현재 값. 없으면 기본 목표가 */
export function judge(answers: Answers, price: number, targetPrice = defaultTarget(price)): Result {
  const rule = RULES.find((r) => r.when(answers));
  return rule
    ? { verdict: rule.verdict, reason: rule.reason(price, targetPrice) }
    : { verdict: "지금 사요", reason: `${answers.when === "이번 주" ? "이번 주" : "이번 시즌"}에 쓸 데가 있고 겹치는 것도 없어서, ${formatPrice(price)}이 아깝지 않아요` };
}
