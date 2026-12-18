// 질문 4개 (qset 3). 질문 화면, 판정(score.ts), 결과의 "왜 이렇게 나왔는지"가 같이 쓴다
import { verbFor, type Category } from "./category.ts";

/** 선택지 순서대로 "1" 긍정 / "2" 보통 / "3" 부정 */
export type Code = "1" | "2" | "3";
export type Option = {
  code: Code;
  label: string; // 화면 문장
  and: string; // 이유 조각: 뒤에 다른 조각이 이어질 때 ("~고")
  end: string; // 이유 조각: 문장을 끝낼 때 ("~요.")
  but: string; // 이유 조각: 반대되는 조각이 이어질 때 ("~지만")
  chip: string; // 칩 짧은 말
};

export type QuestionKey = "when" | "have" | "budget" | "soldout";

export type Question = { key: QuestionKey; topic: string; title: string; why: string; options: Option[] };

type Text = [label: string, and: string, end: string, but: string, chip: string];
const question = (key: QuestionKey, topic: string, title: string, why: string, texts: [Text, Text, Text]): Question => ({
  key,
  topic,
  title,
  why,
  options: texts.map(([label, and, end, but, chip], i) => ({ code: String(i + 1) as Code, label, and, end, but, chip })),
});

/** 패션은 상품 이름에 따라 옷 / 신발 / 가방, 입을 / 신을 / 들 */
const fashionWords = (name?: string) => {
  const verb = verbFor("fashion", name);
  if (verb === "신을") return { thing: "신발", place: "가진 것 중에", verb, worn: "신게", when: "신을지", short: "신음" };
  if (verb === "들") return { thing: "가방", place: "가진 것 중에", verb, worn: "들게", when: "들지", short: "듦" };
  return { thing: "옷", place: "옷장에", verb, worn: "입게", when: "입을지", short: "입음" };
};

const fashionWhen = (name?: string) => {
  const w = fashionWords(name);
  return question("when", `${w.verb} 날`, `이 ${w.thing}, 이번 주에\n바로 꺼내 ${w.verb} 날이 있나요?`, `${w.verb} 날이 가까우면 사고 나서도 잘 ${w.worn} 돼요.`, [
    [`이번 주 약속에 바로 ${w.verb} 수 있어요`, `이번 주 바로 ${w.verb} 자리가 있고`, `이번 주 바로 ${w.verb} 자리가 있어요.`, `이번 주 바로 ${w.verb} 자리가 있지만`, `이번 주 ${w.verb} 날 있음`],
    [`날이 맞거나 일정이 생기면 ${w.verb} 거예요`, `일정이 맞으면 잘 ${w.verb} 것 같고`, `일정이 맞으면 잘 ${w.verb} 것 같아요.`, `일정이 맞으면 잘 ${w.verb} 것 같지만`, `일정 맞으면 ${w.short}`],
    [`아직 언제 ${w.when} 코디가 안 떠올라요`, `아직 언제 ${w.when} 코디가 안 잡혀 있고`, `아직 언제 ${w.when} 코디가 안 잡혀 있어요.`, `아직 언제 ${w.when} 코디가 안 잡혀 있지만`, "코디 아직"],
  ]);
};

const fashionHave = (name?: string) => {
  const w = fashionWords(name);
  return question("have", `겹치는 ${w.thing}`, `${w.place} 비슷한 핏이나\n색의 ${w.thing}이 있나요?`, `${w.place} 없는 ${w.thing}일수록 새로 들일 이유가 커져요.`, [
    ["전혀 없는 새로운 스타일이에요", `${w.place} 겹치는 ${w.thing}이 전혀 없고`, `${w.place} 겹치는 ${w.thing}이 전혀 없어요.`, `${w.place} 겹치는 ${w.thing}이 전혀 없지만`, `겹치는 ${w.thing} 없음`],
    ["비슷한 건 있는데 핏이나 소재가 달라요", "비슷한 건 있지만 디테일이 다르고", "비슷한 건 있지만 디테일이 달라요.", "비슷한 게 있어도 디테일은 다르지만", "핏·소재 다름"],
    [`거의 똑같은 ${w.thing}이 이미 있어요`, `이미 비슷한 ${w.thing}이 ${w.place} 있고`, `이미 비슷한 ${w.thing}이 ${w.place} 있어요.`, `이미 비슷한 ${w.thing}이 ${w.place} 있지만`, `비슷한 ${w.thing} 있음`],
  ]);
};

const WHEN: Record<Category, (name?: string) => Question> = {
  fashion: fashionWhen,
  living: () =>
    question("when", "둘 자리", "이거 들이면, 당장 어디에\n둘지 자리가 보이나요?", "둘 자리가 보이면 들이고 나서도 자주 손이 가요.", [
      ["받자마자 바로 꺼내 쓸 자리가 있어요", "받자마자 바로 쓸 자리가 분명하고", "받자마자 바로 쓸 자리가 분명해요.", "받자마자 바로 쓸 자리가 분명하지만", "바로 쓸 자리 있음"],
      ["조금 정리하거나 상황 맞을 때 쓸 거예요", "상황이 맞으면 잘 쓸 것 같고", "상황이 맞으면 잘 쓸 것 같아요.", "상황이 맞으면 잘 쓸 것 같지만", "상황 맞으면 씀"],
      ["어디에 두고 쓸지 아직 안 그려져요", "아직 어디에 둘지 구체적이진 않고", "아직 어디에 둘지 구체적이진 않아요.", "아직 어디에 둘지 구체적이진 않지만", "둘 곳 아직"],
    ]),
  beauty: () =>
    question("when", "쓸 루틴", "지금 파우치나 데일리 루틴에\n바로 들어갈까요?", "루틴에 들어가면 끝까지 잘 쓰게 돼요.", [
      ["매일 아침저녁으로 바로 쓸 거예요", "데일리 루틴에 바로 들어갈 것 같고", "데일리 루틴에 바로 들어갈 것 같아요.", "데일리 루틴에 바로 들어갈 것 같지만", "매일 쓸 것"],
      ["기분 내고 싶을 때 가끔 쓸 것 같아요", "기분 내고 싶을 때 가끔 쓸 것 같고", "기분 내고 싶을 때 가끔 쓸 것 같아요.", "기분 내고 싶을 때 가끔 쓸 것 같지만", "가끔 쓸 것"],
      ["자주 쓸지 아직 잘 모르겠어요", "자주 손이 갈지 아직 불확실하고", "자주 손이 갈지 아직 불확실해요.", "자주 손이 갈지 아직 불확실하지만", "자주 쓸지 모름"],
    ]),
};

const HAVE: Record<Category, (name?: string) => Question> = {
  fashion: fashionHave,
  living: () =>
    question("have", "겹치는 물건", "지금 가진 것 중에 비슷한\n역할을 하는 게 있나요?", "가진 것과 겹치지 않을수록 새로 들일 이유가 커져요.", [
      ["전혀 없고 딱 필요했던 기능이에요", "기존에 가진 것과 겹치지 않고", "기존에 가진 것과 겹치지 않아요.", "기존에 가진 것과 겹치지 않지만", "겹치는 거 없음"],
      ["있긴 한데 쓰임이나 결이 달라요", "비슷한 건 있지만 쓰임이 다르고", "비슷한 건 있지만 쓰임이 달라요.", "비슷한 게 있어도 쓰임은 다르지만", "쓰임이 다름"],
      ["지금 가진 걸로도 충분히 대신할 수 있어요", "이미 비슷한 용도의 물건이 있고", "이미 비슷한 용도의 물건이 있어요.", "이미 비슷한 용도의 물건이 있지만", "대신할 게 있음"],
    ]),
  beauty: () =>
    question("have", "겹치는 제품", "지금 쓰는 것 중에 다 써 가거나\n겹치는 게 있나요?", "다 써 갈 때 들이면 끝까지 잘 쓰게 돼요.", [
      ["곧 바닥나서 딱 교체할 때가 됐어요", "마침 교체할 타이밍이라 겹치지 않고", "마침 교체할 타이밍이라 겹치지 않아요.", "마침 교체할 타이밍이라 겹치지 않지만", "교체할 때"],
      ["남긴 했는데 색이나 제형이 달라요", "비슷한 건 있지만 색·제형이 다르고", "비슷한 건 있지만 색·제형이 달라요.", "비슷한 게 있어도 색·제형은 다르지만", "색·제형 다름"],
      ["아직 안 쓴 비슷한 게 여러 개 있어요", "이미 비슷한 제품이 서랍에 있고", "이미 비슷한 제품이 서랍에 있어요.", "이미 비슷한 제품이 서랍에 있지만", "비슷한 게 여러 개"],
    ]),
};

const BUDGET = question("budget", "이번 달 예산", "오늘 결제해도 이번 달\n생활비에 무리 없나요?", "이번 달 사정에 맞는 때를 같이 봐요.", [
  ["여유 있어서 고민할 가격대는 아니에요", "예산도 무리 없는 선이고", "예산도 무리 없는 선이에요.", "예산도 무리 없는 선이지만", "예산 여유 있음"],
  ["살짝 부담되지만 감당할 수 있어요", "가격은 살짝 고민되지만 감당할 수 있고", "가격은 살짝 고민되지만 감당할 수 있어요.", "가격은 살짝 고민돼도 감당할 수 있지만", "감당할 수 있음"],
  ["이번 달은 좀 빡빡해요", "이번 달 예산은 넉넉하진 않고", "이번 달 예산은 넉넉하진 않아요.", "이번 달 예산은 넉넉하진 않지만", "이번 달은 빡빡함"],
]);

const SOLDOUT = question("soldout", "내일 품절되면", "만약 내일 품절되면\n어떨 것 같아요?", "없어졌을 때의 마음이 지금 마음의 크기예요.", [
  ["다른 앱까지 뒤져서라도 찾을 거예요", "품절되면 아쉬울 만큼 마음에 남은 상태이고", "품절되면 아쉬울 만큼 마음에 남은 상태예요.", "품절되면 아쉬울 만큼 마음에 남은 상태지만", "품절되면 꼭 찾음"],
  ["조금 아쉽긴 할 것 같아요", "있으면 좋지만 필수는 아닌 정도이고", "있으면 좋지만 필수는 아닌 정도예요.", "있으면 좋아도 필수는 아닌 정도지만", "품절되면 조금 아쉬움"],
  ["그냥 다른 거 찾아볼 것 같아요", "품절돼도 크게 아쉽지 않은 정도이고", "품절돼도 크게 아쉽지 않은 정도예요.", "품절돼도 크게 아쉽지 않은 정도지만", "품절돼도 괜찮음"],
]);

/** 카테고리에 맞는 질문 4개 (when, have, budget, soldout 순서) */
export const questionsFor = (category: Category, name?: string): Question[] => [WHEN[category](name), HAVE[category](name), BUDGET, SOLDOUT];
