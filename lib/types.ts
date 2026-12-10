export const MALLS = ["무신사", "29CM", "지그재그", "에이블리", "기타"] as const;
export type Mall = (typeof MALLS)[number];

export const QUESTIONS = [
  { key: "when", title: "언제 쓸 것 같아요?", options: ["이번 주", "이번 시즌", "언젠가"] },
  { key: "similar", title: "비슷한 거 이미 있어요?", options: ["없어요", "비슷한 게 있어요"] },
  { key: "price", title: "가격은 어때요?", options: ["괜찮아요", "세일 기다리는 중", "좀 비싸요"] },
] as const;

export type Answers = {
  when: (typeof QUESTIONS)[0]["options"][number];
  similar: (typeof QUESTIONS)[1]["options"][number];
  price: (typeof QUESTIONS)[2]["options"][number];
};

export type Item = { id: string; name: string; price: number; mall: Mall };
export type SavedVerdict = "buy" | "wait";
/** 다시 볼 상품. "지금 사요"는 targetPrice가 없다 */
export type SavedItem = Item & { answers: Answers; decidedAt: number; verdict: SavedVerdict; targetPrice?: number };
