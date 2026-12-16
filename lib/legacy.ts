// 예전 질문 4개(qset 없음)로 저장한 상품을 보여 주기 위한 코드. 새 상품에는 쓰지 않는다 (새 판정은 score.ts)
import { QUESTIONS, WHEN_TEXT, type Answers, type SavedItem } from "./types.ts";
import type { Verdict } from "./verdict.ts";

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

export function judge(answers: Answers): Result {
  const { verdict, reason, keys } = RULES.find((r) => r.when(answers)) ?? DEFAULT;
  return { verdict, reason, keys };
}

// 내가 고른 답을 말로 풀어 쓴다. 결론 화면과 홈 예시 카드가 같이 쓴다
const LABELS: { [K in keyof Answers]: Record<Answers[K], string> } = {
  when: WHEN_TEXT,
  similar: { 없어요: "비슷한 게 없어요", "비슷한 게 있어요": "비슷한 게 있어요" },
  price: { 괜찮아요: "가격은 적당해요", "좀 비싸요": "가격이 좀 비싸요" },
  sale: { "그래도 갖고 싶어요": "세일이 끝나도 갖고 싶어요", "세일이라 끌리는 거예요": "세일이라 끌려요" },
};

/** 칩 문구. 4번째 질문 전에 저장한 상품은 sale 칩을 보여 주지 않는다(withSale=false) */
export const answerLabels = (a: Answers, withSale = true) => [
  LABELS.when[a.when],
  LABELS.similar[a.similar],
  LABELS.price[a.price],
  ...(withSale ? [LABELS.sale[a.sale]] : []),
];


/** answerLabels와 같은 순서(when, similar, price, sale)로, 판정을 결정한 답의 칩에 true */
export const highlightOf = (keys: (keyof Answers)[]) => (["when", "similar", "price", "sale"] as const).map((k) => keys.includes(k));


/** 저장된 답이 모두 올바르면(예전 상품은 sale을 채워서) 돌려준다. 아주 예전 값처럼 답이 없으면 null (결과를 다시 만들 수 없다) */
/** 4번째 질문 전에 저장한 상품인지. 그렇다면 4번째 칩은 보여 주지 않는다 */
export const hasSale = (item: SavedItem) => (item.answers as Partial<Answers> | undefined)?.sale !== undefined;

export function answersOf(item: SavedItem): Answers | null {
  const stored = item.answers as Partial<Record<string, string>> | undefined;
  if (!stored) return null;
  // 없어진 선택지 "세일 기다리는 중"으로 저장한 값은 "좀 비싸요"로 읽는다
  const migrated = stored.price === "세일 기다리는 중" ? { ...stored, price: "좀 비싸요" } : stored;
  // 4번째 질문 전에 저장한 상품은 "그래도 갖고 싶어요"로 본다
  const answers: Partial<Record<string, string>> = { sale: "그래도 갖고 싶어요", ...migrated };
  return QUESTIONS.every((q) => (q.options as readonly string[]).includes(answers[q.key] ?? "")) ? (answers as Answers) : null;
}

/**
 * "기다려요"로 저장한 상품의 이유 문장. 예전 규칙에서 저장한 상품(이번 주 + 없어요 + 좀 비싸요)은
 * 지금 규칙으로는 "지금 사요"라서, 저장한 결론에 맞는 예전 문장을 보여준다
 */
export const waitReason = (answers: Answers) => {
  const { verdict, reason, keys } = judge(answers);
  if (verdict === "기다려요") return { reason, highlight: highlightOf(keys) };
  // 언젠가 + 없어요 + 괜찮아요는 예전에 "기다려요"였다 (지금은 4번째 답에 따라 "지금 사요")
  if (answers.when === "언젠가") return { reason: "필요해서보다 눈에 밟혀서라면, 며칠 두면 마음이 정리돼요", highlight: highlightOf(["when"]) };
  return { reason: "쓸 데는 분명하지만 가격이 걸려요. 목표가까지 기다려 봐요", highlight: highlightOf(["price"]) };
};

