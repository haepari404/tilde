// 질문 4개. 질문 화면, 판정(score.ts), 결과의 "왜 이렇게 나왔는지"가 같이 쓴다
import { verbFor, type Category } from "./category.ts";
import { groupOf, type Group } from "./group.ts";

export type Points = 1 | 0 | -1;
export type Option = {
  code: string; // 영문 고정값 (측정·저장용)
  label: string; // 답 버튼 글자
  points: Points; // +1 사는 쪽, 0 보통, -1 쉬어 가는 쪽
  chip: string; // 결과 카드의 칩
  and: string; // 이유 문장의 앞 조각 ("~고")
  but: string; // 뒤 조각과 방향이 다를 때의 앞 조각 ("~지만")
  end: string; // 이유 문장을 끝내는 말
};

export type QuestionKey = "when" | "have" | "budget" | "soldout";

export type Question = { key: QuestionKey; tag: string; title: string; why: string; options: Option[] };

const o = (code: string, points: Points, label: string, chip: string, and: string, but: string, end: string): Option => ({ code, points, label, chip, and, but, end });

/** 패션의 물건 이름 (옷 / 신발 / 가방). 동사(verbFor)를 따른다 */
const thing = (verb: string) => (verb === "신을" ? "신발" : verb === "들" ? "가방" : "옷");

const WHEN: Record<Group, (verb: string) => Question> = {
  fashion: (v) => ({
    key: "when",
    tag: `${v} 날`,
    title: `이 ${thing(v)}, 이번 주에 바로\n꺼내 ${v} 날이 있나요?`,
    why: `${v} 날이 가까우면 사고 나서도 잘 ${v === "들" ? "들게" : v === "신을" ? "신게" : "입게"} 돼요.`,
    options: [
      o("now", 1, `이번 주 약속에 바로 ${v} 수 있어요`, `이번 주에 ${v} 예정`, `이번 주에 바로 ${v} 수 있고`, `이번 주에 바로 ${v} 수 있지만`, `이번 주에 바로 ${v} 수 있어요`),
      o("month", 0, `날이 맞거나 일정이 생기면 ${v} 거예요`, `일정 맞으면 ${v === "들" ? "듦" : v === "신을" ? "신음" : "입음"}`, `일정이 맞으면 잘 ${v} 것 같고`, `일정이 맞으면 ${v} 것 같지만`, `일정이 맞으면 잘 ${v} 것 같아요`),
      o("none", -1, `아직 언제 ${v === "들" ? "들지" : v === "신을" ? "신을지" : "입을지"} 코디가 안 떠올라요`, "코디는 아직", `${v} 날이 아직 안 떠오르고`, `${v} 날은 아직 안 떠오르지만`, `${v} 날이 아직 안 떠올라요`),
    ],
  }),
  home: () => ({
    key: "when",
    tag: "둘 자리",
    title: "이거 들이면, 당장 어디에\n둘지 자리가 보이나요?",
    why: "둘 자리가 보이면 들이고 나서도 자주 손이 가요.",
    options: [
      o("now", 1, "받자마자 바로 꺼내 쓸 자리가 있어요", "바로 쓸 자리 있음", "받자마자 바로 쓸 자리가 분명하고", "바로 쓸 자리는 분명하지만", "받자마자 바로 쓸 자리가 분명해요"),
      o("month", 0, "조금 정리하거나 상황 맞을 때 쓸 거예요", "정리하면 쓸 자리", "조금 정리하면 쓸 자리가 있고", "정리하면 쓸 수 있지만", "조금 정리하면 쓸 자리가 있어요"),
      o("none", -1, "어디에 두고 쓸지 아직 안 그려져요", "자리는 아직", "둘 자리가 아직 안 그려지고", "둘 자리는 아직 안 그려지지만", "둘 자리가 아직 안 그려져요"),
    ],
  }),
  beauty: () => ({
    key: "when",
    tag: "쓸 루틴",
    title: "지금 파우치나 데일리 루틴에\n바로 들어갈까요?",
    why: "루틴에 들어가면 끝까지 잘 쓰게 돼요.",
    options: [
      o("now", 1, "매일 아침저녁으로 바로 쓸 거예요", "매일 쓸 예정", "매일 바로 쓸 것 같고", "매일 쓸 것 같지만", "매일 바로 쓸 것 같아요"),
      o("month", 0, "기분 내고 싶을 때 가끔 쓸 것 같아요", "가끔 쓸 것 같음", "기분 낼 때 가끔 쓸 것 같고", "가끔은 쓸 것 같지만", "기분 낼 때 가끔 쓸 것 같아요"),
      o("none", -1, "자주 쓸지 아직 잘 모르겠어요", "자주 쓸지 모름", "자주 손이 갈지 아직 불확실하고", "자주 손이 갈지는 모르겠지만", "자주 손이 갈지 아직 불확실해요"),
    ],
  }),
};

const similar = (tag: string, title: string, why: string, labels: [string, string, string]): Question => ({
  key: "have",
  tag,
  title,
  why,
  options: [
    o("none", 1, labels[0], "겹치는 게 없음", "겹치는 게 없고", "겹치는 건 없지만", "새로 들일 이유가 있어요"),
    o("similar", 0, labels[1], "비슷하지만 다름", "비슷한 것과는 조금 다르고", "비슷한 게 있긴 하지만", "가진 것과는 조금 달라요"),
    o("same", -1, labels[2], "거의 같은 게 있음", "거의 같은 게 이미 있고", "거의 같은 게 있긴 하지만", "가진 걸로도 충분해요"),
  ],
});

const HAVE: Record<Group, (verb: string) => Question> = {
  fashion: (v) => {
    const t = thing(v);
    return similar(
      `겹치는 ${t}`,
      `${t === "옷" ? "옷장에" : "가진 것 중에"} 비슷한 핏이나\n색의 ${t}이 있나요?`.replace("가방이", "가방이").replace("신발이", "신발이"),
      `${t === "옷" ? "옷장에" : "가진 것 중에"} 없는 ${t}일수록 새로 들일 이유가 커져요.`,
      ["전혀 없는 새로운 스타일이에요", "비슷한 건 있는데 핏이나 소재가 달라요", `거의 똑같은 ${t}이 이미 있어요`],
    );
  },
  home: () => similar("겹치는 물건", "집에 같은 일을 하는\n물건이 있나요?", "집에 없는 물건일수록 새로 들일 이유가 커져요.", ["전혀 없는 새로운 물건이에요", "비슷한 건 있는데 기능이나 모양이 달라요", "거의 똑같은 게 이미 있어요"]),
  beauty: () => similar("겹치는 제품", "파우치에 비슷한 색이나\n제품이 있나요?", "없는 제품일수록 새로 들일 이유가 커져요.", ["전혀 없는 새로운 제품이에요", "비슷한 건 있는데 색이나 질감이 달라요", "거의 똑같은 게 이미 있어요"]),
};

const BUDGET: Question = {
  key: "budget",
  tag: "이번 달 예산",
  title: "오늘 결제해도 이번 달\n생활비에 무리 없나요?",
  why: "이번 달 사정에 맞는 때를 같이 봐요.",
  options: [
    o("ok", 1, "여유 있어서 고민할 가격대는 아니에요", "예산 여유 있음", "이번 달 예산에 여유가 있고", "이번 달 예산은 여유 있지만", "이번 달 예산에 여유가 있어요"),
    o("some", 0, "살짝 부담되지만 감당할 수 있어요", "감당할 만함", "예산은 감당할 만하고", "예산은 감당할 만하지만", "예산은 감당할 만해요"),
    o("tight", -1, "이번 달은 좀 빡빡해요", "이번 달은 빡빡함", "이번 달 예산은 넉넉하지 않고", "이번 달 예산은 넉넉하지 않지만", "이번 달 예산은 넉넉하진 않아요"),
  ],
};

const SOLDOUT: Question = {
  key: "soldout",
  tag: "내일 품절되면",
  title: "만약 내일 품절되면\n어떨 것 같아요?",
  why: "없어졌을 때의 마음이 지금 마음의 크기예요.",
  options: [
    o("hunt", 1, "다른 앱까지 뒤져서라도 찾을 거예요", "품절되면 꼭 찾음", "품절되면 꼭 찾을 만큼 마음에 남았고", "품절되면 찾을 만큼 마음에 남았지만", "품절되면 아쉬울 만큼 마음에 남은 상태예요"),
    o("sad", 0, "조금 아쉽긴 할 것 같아요", "품절되면 조금 아쉬움", "품절되면 조금 아쉬울 것 같고", "품절되면 조금 아쉽겠지만", "품절되면 조금 아쉬운 정도예요"),
    o("other", -1, "그냥 다른 거 찾아볼 것 같아요", "품절돼도 괜찮음", "품절돼도 다른 걸 찾을 것 같고", "품절돼도 괜찮긴 하지만", "품절돼도 크게 아쉽지 않은 정도예요"),
  ],
};

/** 카테고리에 맞는 질문 4개 (when, have, budget, soldout 순서) */
export const questionsFor = (category: Category, name?: string): Question[] => {
  const group = groupOf(category);
  const verb = verbFor(category, name);
  return [WHEN[group](verb), HAVE[group](verb), BUDGET, SOLDOUT];
};
