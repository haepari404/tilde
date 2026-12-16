// 이유 문장 조각. 판정 이유는 "가장 큰 + 관점"과 "가장 큰 − 관점"을 맞세워 만든다 (score.ts)
// but = "~어도"로 끝나는 앞 조각, so = 문장을 끝내는 말, wait = "기다려요"의 끝말. 숫자와 금액은 넣지 않는다
import type { Category } from "./category.ts";

export type Frag = { but: string; so: string; wait?: string };

/** 사용 빈도를 말로 (use의 often / sometimes / rarely 순) */
const FREQ: Record<Category, [string, string, string]> = {
  fashion: ["자주 입을", "가끔 입을", "특별한 날에만 입을"],
  beauty: ["매일 바를", "가끔 바를", "기분 낼 때 바를"],
  tech: ["매일 쓸", "자주 쓸", "가끔 쓸"],
  living: ["매일 쓸", "자주 쓸", "가끔 쓸"],
  etc: ["자주 쓸", "가끔 쓸", "특별한 날에만 쓸"],
};
const USE_CODES = ["often", "sometimes", "rarely"];
export const freqOf = (category: Category, use: string) => FREQ[category][USE_CODES.indexOf(use)];

/** v = verbFor 결과 (입을 / 신을 / 들 / 바를 / 쓸) */
export const whenFrags = (v: string): Record<string, Frag> => ({
  now: { but: `이번 주에 ${v} 거여도`, so: `이번 주에 바로 ${v} 거라면, 지금 들이면 딱 맞아요` },
  month: { but: `한 달 안에 ${v} 거여도`, so: `한 달 안에 ${v} 거라면, 지금 들여도 좋아요` },
  none: { but: `${v} 날은 아직 없어도`, so: `${v} 날이 정해지지 않았다면, 지금 아니어도 괜찮아요`, wait: `${v} 날이 생길 때 다시 물어봐도 늦지 않아요` },
});

const SIMILAR: Record<string, Frag> = {
  none: { but: "비슷한 게 없어도", so: "비슷한 게 없으니 새로 들일 자리가 있어요" },
  has: { but: "비슷한 게 있어 망설여져도", so: "비슷한 게 있으니, 지금 가진 걸로도 충분해요", wait: "가진 걸 먼저 써 보면 정말 필요한지 알 수 있어요" },
};

export const HAVE: Record<Category, Record<string, Frag>> = {
  fashion: SIMILAR,
  etc: SIMILAR,
  beauty: {
    empty: { but: "거의 다 써 가도", so: "거의 다 썼다면, 곧 필요해질 물건이에요" },
    plenty: { but: "아직 많이 남았어도", so: "아직 많이 남았으니, 다 쓰고 만나도 좋아요", wait: "지금 쓰는 걸 다 써 갈 때쯤 다시 봐요" },
    stocked: { but: "사 둔 게 있어도", so: "사 둔 게 있으니, 그걸 먼저 즐겨요", wait: "사 둔 걸 먼저 열어 보고 정해도 돼요" },
  },
  tech: {
    broken: { but: "쓰던 게 없거나 고장 났어도", so: "쓰던 게 없거나 고장 났다면, 새로 들일 때예요" },
    works: { but: "지금 쓰는 게 아직 잘 돼도", so: "지금 쓰는 게 잘 되니, 조금 더 함께해도 좋아요", wait: "지금 것을 더 써 보고 다시 물어봐도 늦지 않아요" },
  },
  living: {
    spot: { but: "둘 곳이 있어도", so: "둘 곳이 정해져 있으니, 들이자마자 편하게 쓸 수 있어요" },
    nospot: { but: "둘 곳을 아직 못 정했어도", so: "둘 곳을 먼저 마련하면 더 반갑게 들일 수 있어요", wait: "둘 곳을 먼저 정하고 다시 봐요" },
  },
};

/** 가격(값어치) 관점. valueScore가 +2, +1, −1일 때만 있다 (0점은 고르지 않는다) */
export const valueFrag = (valueScore: number, f: string): Frag | null =>
  valueScore === 2
    ? { but: `${f} 물건이어도`, so: `${f} 물건이라 값은 충분히 해요` }
    : valueScore === 1
      ? { but: `${f} 물건이어도`, so: `${f} 물건이라 값이 아깝지 않아요` }
      : valueScore === -1
        ? { but: `${f} 물건이라 가격이 조금 높아도`, so: `${f} 물건이라, 이 가격이면 한 번 더 생각해 봐도 좋아요`, wait: `${f} 물건이라, 가격이 내려올 때 만나도 좋아요` }
        : null;

export const mindFrags = (v: string): Record<string, Frag> => ({
  days: { but: "며칠째 생각나도", so: "며칠째 생각난다면, 지나가는 마음은 아니에요" },
  weeks: { but: "몇 주째 마음에 두었어도", so: "몇 주째 마음에 둔 거라면, 진짜 갖고 싶은 거예요" },
  // weeks인데 쓸 날이 없는 경우(−점)
  weeksNoDate: { but: "오래 고민했어도", so: `오래 고민했어도 ${v} 날이 아직 없다면, 조금 더 두고 봐도 괜찮아요`, wait: `${v} 날이 생길 때까지 두고 봐도 괜찮아요` },
});

export const BUDGET: Record<string, Frag> = {
  ok: { but: "예산은 여유 있어도", so: "예산에 여유가 있으니, 부담 없이 들일 수 있어요" },
  tight: { but: "예산이 넉넉하진 않아도", so: "다음 달에 만나면 더 가볍게 살 수 있어요", wait: "다음 달 예산으로 다시 물어봐요" },
  over: { but: "이번 달 예산을 다 썼어도", so: "이번 달은 여기까지, 다음 달에 다시 봐요", wait: "다음 달 예산으로 다시 물어봐요" },
};

/** 예외 문장의 끝말 */
export const OVER_BUDGET_TAIL = "다음 달 예산으로 만나도 늦지 않아요";
export const FIRST_LOOK_TAIL = "오늘 처음 본 거라면 하루만 두고 봐요";
export const UNDECIDED_WAIT = "마음이 가는 이유가 있어요. 며칠 두고 보면 더 또렷해져요";
