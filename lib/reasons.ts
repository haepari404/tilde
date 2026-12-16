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

export const WHEN: Record<string, Frag> = {
  now: { but: "이번 주에 쓸 데가 있어도", so: "바로 쓸 데가 있으면, 기다리는 동안 못 쓰는 게 더 아까워요" },
  month: { but: "한 달 안에 쓸 거여도", so: "한 달 안에 쓸 거라면, 미룰 이유가 크지 않아요" },
  none: { but: "정해진 날은 없어도", so: "쓸 날이 정해지지 않았다면, 지금 아니어도 괜찮아요", wait: "쓸 날이 생길 때 다시 물어봐도 늦지 않아요" },
};

const SIMILAR: Record<string, Frag> = {
  none: { but: "비슷한 게 없어도", so: "비슷한 게 없으니 새로 들일 자리가 있어요" },
  has: { but: "비슷한 게 있어 망설여져도", so: "비슷한 게 이미 있다면, 없어도 아쉽지 않을 거예요", wait: "가진 걸 먼저 써 보면 정말 필요한지 알 수 있어요" },
};

export const HAVE: Record<Category, Record<string, Frag>> = {
  fashion: SIMILAR,
  etc: SIMILAR,
  beauty: {
    empty: { but: "거의 다 써 가도", so: "거의 다 썼다면, 곧 필요해질 물건이에요" },
    plenty: { but: "아직 많이 남았어도", so: "아직 많이 남았다면, 다 쓸 때까지 미뤄도 돼요", wait: "지금 쓰는 걸 다 써 갈 때쯤 다시 봐요" },
    stocked: { but: "사 둔 게 있어도", so: "사 둔 게 있다면, 이번엔 없어도 괜찮아요", wait: "사 둔 걸 먼저 열어 보고 정해도 돼요" },
  },
  tech: {
    broken: { but: "쓰던 게 없거나 고장 났어도", so: "쓰던 게 없거나 고장 났다면, 미룰수록 불편만 길어져요" },
    works: { but: "지금 쓰는 게 아직 잘 돼도", so: "지금 쓰는 게 잘 된다면, 바꿀 이유가 약해요", wait: "지금 쓰는 게 불편해질 때 다시 봐도 늦지 않아요" },
  },
  living: {
    spot: { but: "둘 곳이 있어도", so: "둘 곳이 정해져 있으면, 들여도 짐이 되지 않아요" },
    nospot: { but: "둘 곳이 마땅치 않아도", so: "둘 곳이 마땅치 않다면 짐이 돼요", wait: "둘 곳을 먼저 정하고 다시 봐요" },
  },
};

/** 가격(값어치) 관점. valueScore가 +2, +1, −1일 때만 있다 (0점은 고르지 않는다) */
export const valueFrag = (valueScore: number, f: string): Frag | null =>
  valueScore === 2
    ? { but: `${f} 물건이어도`, so: `${f} 물건이라 값은 충분히 해요` }
    : valueScore === 1
      ? { but: `${f} 물건이어도`, so: `${f} 물건이라 값이 아깝지 않아요` }
      : valueScore === -1
        ? { but: `${f} 물건치고는 비싸도`, so: `${f} 물건치고는 큰 금액이에요`, wait: `${f} 물건치고는 비싸니, 가격이 내려올 때 사도 돼요` }
        : null;

export const MIND: Record<string, Frag> = {
  days: { but: "며칠째 생각나도", so: "며칠째 생각난다면, 지나가는 마음은 아니에요" },
  weeks: { but: "몇 주째 마음에 두었어도", so: "몇 주째 마음에 둔 거라면, 진짜 갖고 싶은 거예요" },
  // weeks인데 쓸 날이 없는 경우(−점)
  weeksNoDate: { but: "오래 고민했어도", so: "오래 고민했는데 쓸 날이 없다면, 갖고 싶은 마음만 남은 거예요", wait: "쓸 날이 생길 때까지 두고 봐도 괜찮아요" },
};

export const BUDGET: Record<string, Frag> = {
  ok: { but: "예산은 여유 있어도", so: "예산에 여유가 있으니, 부담 없이 들일 수 있어요" },
  tight: { but: "예산이 빠듯해도", so: "이번 달이 빠듯하다면, 다음 달로 미뤄도 괜찮아요", wait: "예산이 빠듯하니 다음 달에 다시 물어봐요" },
  over: { but: "예산을 넘었어도", so: "이번 달 예산을 넘었다면, 이번엔 쉬어 가요", wait: "예산을 넘었으니 다음 달에 다시 물어봐요" },
};

/** 예외 문장의 끝말 */
export const OVER_BUDGET_TAIL = "이번 달 예산을 넘었다면 다음 달에 사도 늦지 않아요";
export const FIRST_LOOK_TAIL = "오늘 처음 본 거라면 하루만 두고 봐요";
export const UNDECIDED_WAIT = "끌리는 이유는 있지만 아직 결정적이진 않아요. 며칠 두고 봐요";
