import type { Category } from "./category.ts";
import type { QuestionKey } from "./questions.ts";
export const MALLS = ["무신사", "29CM", "지그재그", "에이블리", "기타"] as const;
export type Mall = (typeof MALLS)[number];

export const QUESTIONS = [
  { key: "when", title: "지금 어떤 마음이에요?", options: ["이번 주", "이번 시즌", "언젠가"] },
  { key: "similar", title: "비슷한 게 이미 있어요?", options: ["없어요", "비슷한 게 있어요"] },
  { key: "price", title: "가격은 어때요?", options: ["괜찮아요", "좀 비싸요"] },
  { key: "sale", title: "세일이 끝나도 갖고 싶어요?", options: ["그래도 갖고 싶어요", "세일이라 끌리는 거예요"] },
] as const;

export type Answers = {
  when: (typeof QUESTIONS)[0]["options"][number];
  similar: (typeof QUESTIONS)[1]["options"][number];
  price: (typeof QUESTIONS)[2]["options"][number];
  /** 질문 4개가 되기 전에 저장한 상품에는 없다. 읽을 때 "그래도 갖고 싶어요"로 본다(answersOf) */
  sale: (typeof QUESTIONS)[3]["options"][number];
};

// (예전 질문 4개) 1번 질문의 답을 화면에 보여 줄 문구. 판정은 위의 원래 값(이번 주 등)으로 한다
export const WHEN_TEXT: Record<Answers["when"], string> = {
  "이번 주": "바로 쓸 데가 있어요",
  "이번 시즌": "이번 시즌에 잘 쓸 것 같아요",
  언젠가: "그냥 자꾸 눈에 밟혀요",
};

/** 새 질문 5개(qset 2)의 답. 문구가 아니라 questions.ts의 code로 저장한다 */
export type AnswersV2 = Record<QuestionKey, string>;

export type Item = { id: string; name: string; price: number; mall: Mall; category?: Category };
export type SavedVerdict = "buy" | "wait";
/**
 * 다시 볼 상품. "지금 사요"는 보통 targetPrice가 없다.
 * 다시 판단에서 "목표가 이하로 내려갔어요"를 고르면 "지금 사요"로 바뀌고, 이유 문장에 쓰려고 targetPrice를 남기며 droppedBelowTarget이 true가 된다
 */
export type SavedItem = Item & {
  /** qset이 2면 AnswersV2(새 질문 5개), 없으면 예전 질문 4개의 답(Answers) */
  answers: Answers | AnswersV2;
  decidedAt: number;
  verdict: SavedVerdict;
  targetPrice?: number;
  droppedBelowTarget?: boolean;
  /** 새 질문으로 저장했으면 2. 이때 저장 시점의 이유 문장과 강조할 질문도 같이 저장한다 (목록·저장 결과는 다시 계산하지 않는다) */
  qset?: 2;
  reason?: string;
  keys?: QuestionKey[];
};
