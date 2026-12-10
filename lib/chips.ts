import type { Answers } from "./types.ts";

// 내가 고른 답을 말로 풀어 쓴다. 결론 화면과 홈 예시 카드가 같이 쓴다
const LABELS: { [K in keyof Answers]: Record<Answers[K], string> } = {
  when: { "이번 주": "이번 주에 입을 일 있어요", "이번 시즌": "이번 시즌에 입을 일 있어요", 언젠가: "언젠가 입을 거예요" },
  similar: { 없어요: "비슷한 옷은 없어요", "비슷한 게 있어요": "비슷한 옷이 있어요" },
  price: { 괜찮아요: "가격은 적당해요", "세일 기다리는 중": "세일을 기다리는 중이에요", "좀 비싸요": "가격이 좀 비싸요" },
};

export const answerLabels = (a: Answers) => [LABELS.when[a.when], LABELS.similar[a.similar], LABELS.price[a.price]];
