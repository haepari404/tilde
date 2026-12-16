// 새 질문 데이터. 질문 화면과 점수표 판정(score.ts)이 같이 쓴다
import { verbFor, type Category } from "./category.ts";

export type Option = {
  code: string; // 영문 고정값 (측정·저장용)
  label: string; // 화면 글자
  points?: number; // 판정 점수
  pointsIfNoDate?: number; // mind(4번)만: 언제가 "딱히 정해진 날은 없어요"(none)일 때의 점수
  uses?: number; // 3번(use): 예상 사용 횟수
};

export type QuestionKey = "when" | "have" | "use" | "mind" | "budget";

export type Question = {
  key: QuestionKey;
  title: string;
  why: string; // '왜 물어요?' 한 줄 (화면에는 아직 안 씀)
  options: Option[];
};

const when = (category: Category, name?: string): Question => ({
  key: "when",
  title: `언제 ${verbFor(category, name)} 것 같아요?`,
  why: `${verbFor(category, name)} 날이 가까우면 지금 사는 게 편해요`,
  options: [
    { code: "now", label: "이번 주에 바로", points: 2 },
    { code: "month", label: "한 달 안에", points: 1 },
    { code: "none", label: "딱히 정해진 날은 없어요", points: -1 },
  ],
});

const SIMILAR = (title: string, none: string, replace: string, has: string): Pick<Question, "title" | "options"> => ({
  title,
  options: [
    { code: "none", label: none, points: 1 },
    { code: "replace", label: replace, points: 0 },
    { code: "has", label: has, points: -2 },
  ],
});

const HAVE_WHY = "겹치는지, 바꾸는 건지에 따라 달라요";

const have: Record<Category, Question> = {
  fashion: { key: "have", why: HAVE_WHY, ...SIMILAR("비슷한 걸 이미 갖고 있어요?", "없어요", "있는데 바꾸고 싶어요", "비슷한 게 있어요") },
  beauty: {
    key: "have",
    why: HAVE_WHY,
    title: "지금 쓰는 게 얼마나 남았어요?",
    options: [
      { code: "empty", label: "거의 다 썼어요", points: 1 },
      { code: "plenty", label: "아직 많이 남았어요", points: -1 },
      { code: "stocked", label: "비슷한 걸 또 사 두었어요", points: -2 },
    ],
  },
  tech: {
    key: "have",
    why: HAVE_WHY,
    title: "지금 쓰는 기기는 어때요?",
    options: [
      { code: "broken", label: "없거나 고장났어요", points: 1 },
      { code: "meh", label: "아쉬운 점이 있어요", points: 0 },
      { code: "works", label: "아직 잘 돼요", points: -2 },
    ],
  },
  living: {
    key: "have",
    why: HAVE_WHY,
    title: "둘 자리가 정해져 있어요?",
    options: [
      { code: "spot", label: "바로 둘 곳이 있어요", points: 1 },
      { code: "clear", label: "치우고 두면 돼요", points: 0 },
      { code: "nospot", label: "둘 곳을 아직 못 정했어요", points: -2 },
    ],
  },
  etc: { key: "have", why: HAVE_WHY, ...SIMILAR("비슷한 게 이미 있어요?", "없어요", "있는데 바꾸고 싶어요", "비슷한 게 있어요") },
};

const USE_WHY = "얼마나 쓰느냐에 따라 같은 값도 다르게 느껴져요";

const use = (title: string, labels: [string, string, string], uses: [number, number, number]): Question => ({
  key: "use",
  title,
  why: USE_WHY,
  options: (["often", "sometimes", "rarely"] as const).map((code, i) => ({ code, label: labels[i], uses: uses[i] })),
});

const FASHION_USE = use("얼마나 자주 입을 것 같아요?", ["일주일에 여러 번", "한 달에 몇 번", "특별한 날에만"], [100, 30, 5]);
const DAILY_USE = use("얼마나 자주 쓸 것 같아요?", ["매일", "일주일에 몇 번", "가끔"], [600, 200, 30]);

const useBy: Record<Category, Question> = {
  fashion: FASHION_USE,
  beauty: use("얼마나 자주 바를 것 같아요?", ["매일", "가끔", "기분 낼 때"], [120, 40, 15]),
  tech: DAILY_USE,
  living: DAILY_USE,
  etc: use("얼마나 자주 쓸 것 같아요?", ["일주일에 여러 번", "한 달에 몇 번", "특별한 날에만"], [100, 30, 5]),
};

const mind: Question = {
  key: "mind",
  title: "이 상품, 언제부터 고민했어요?",
  why: "고민한 시간이 마음의 크기를 알려 줘요",
  options: [
    { code: "today", label: "오늘 처음 봤어요", points: 0 },
    { code: "days", label: "며칠 됐어요", points: 1 },
    // 오래 고민했는데 쓸 날이 없으면 갖고 싶은 마음뿐이라 −1
    { code: "weeks", label: "몇 주 지났어요", points: 1, pointsIfNoDate: -1 },
  ],
};

const budget: Question = {
  key: "budget",
  title: "이번 달 쇼핑 예산은요?",
  why: "이번 달 사정에 맞는 때를 같이 봐요",
  options: [
    { code: "ok", label: "여유 있어요", points: 1 },
    { code: "tight", label: "넉넉하진 않아요", points: -1 },
    { code: "over", label: "이번 달은 다 썼어요", points: -2 },
  ],
};

/** 카테고리에 맞는 질문 5개 (when, have, use, mind, budget 순서) */
export const questionsFor = (category: Category, name?: string): Question[] => [when(category, name), have[category], useBy[category], mind, budget];
