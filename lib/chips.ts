import { formatPrice } from "./format.ts";
import { WHEN_TEXT, type Answers } from "./types.ts";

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

/** 기다려요 결과의 세일 시기 한 줄. 날짜나 행사 이름은 틀릴 수 있어서 쓰지 않는다 */
export const SALE_TIP = "보통 시즌이 끝날 무렵 할인이 커져요";

/** answerLabels와 같은 순서(when, similar, price, sale)로, 판정을 결정한 답의 칩에 true */
export const highlightOf = (keys: (keyof Answers)[]) => (["when", "similar", "price", "sale"] as const).map((k) => keys.includes(k));

/** 기다려요 결과의 설명 한 줄. 알림이나 자동 판정이 있는 것처럼 보이는 말은 쓰지 않는다 */
export const waitNote = (target: number) => `${formatPrice(target)} 이하로 내려가면 그때 사도 괜찮아요. 가격은 직접 확인해 주세요`;
