import assert from "node:assert/strict";
import { test } from "node:test";
import { QUESTIONS, type Answers } from "../lib/types.ts";
import { DEFAULT, judge, RULES } from "../lib/verdict.ts";

const ALL = (() => {
  const out: Answers[] = [];
  const [when, similar, price, sale] = QUESTIONS;
  for (const w of when.options) for (const s of similar.options) for (const p of price.options) for (const l of sale.options) out.push({ when: w, similar: s, price: p, sale: l } as Answers);
  return out;
})();
const ans = (when: string, similar: string, price: string, sale: string) => ({ when, similar, price, sale }) as Answers;

// 행: 언제 / 비슷한 것, 열: (괜찮아요, 그래도 갖고 싶어요) (괜찮아요, 세일이라) (좀 비싸요, 그래도) (좀 비싸요, 세일이라)
// B=지금 사요, W=기다려요, N=안 사도 돼요
const TABLE: Record<string, string> = {
  "이번 주/없어요": "BBBB",
  "이번 주/비슷한 게 있어요": "WNWN",
  "이번 시즌/없어요": "BWWW",
  "이번 시즌/비슷한 게 있어요": "WNWN",
  "언젠가/없어요": "BNWN",
  "언젠가/비슷한 게 있어요": "NNNN",
};
const CODE = { "지금 사요": "B", 기다려요: "W", "안 사도 돼요": "N" };

test("24가지 답 조합의 결론과 분포(지금 사요 6 / 기다려요 8 / 안 사도 돼요 10)", () => {
  const got: Record<string, string> = {};
  for (const a of ALL) got[`${a.when}/${a.similar}`] = (got[`${a.when}/${a.similar}`] ?? "") + CODE[judge(a).verdict];
  assert.equal(ALL.length, 24);
  assert.deepEqual(got, TABLE);
  const count = (c: string) => ALL.filter((a) => CODE[judge(a).verdict] === c).length;
  assert.deepEqual([count("B"), count("W"), count("N")], [6, 8, 10]);
});

test("죽은 규칙이 없다: 모든 규칙(과 마지막 기본값)이 최소 한 조합에서 걸린다", () => {
  const hits = new Map<object, number>();
  for (const a of ALL) {
    const rule = RULES.find((r) => r.when(a)) ?? DEFAULT;
    hits.set(rule, (hits.get(rule) ?? 0) + 1);
  }
  for (const rule of [...RULES, DEFAULT]) assert.ok(hits.get(rule), `한 번도 안 걸림: ${rule.reason}`);
  assert.equal([...hits.values()].reduce((x, y) => x + y, 0), 24);
});

test("24가지 조합 모두 이유 문장이 있고, 길이·표현 기준을 지킨다", () => {
  for (const a of ALL) {
    const { verdict, reason } = judge(a);
    const label = Object.values(a).join("/");
    assert.ok(reason, `문장 없음: ${label}`);
    // 안 사도 돼요는 뒤에 "{쇼핑몰} 찜에서 지워도 괜찮아요"가 붙어서 조금 짧게 쓴다
    const [min, max] = verdict === "안 사도 돼요" ? [20, 40] : [25, 40];
    assert.ok(reason.length >= min && reason.length <= max, `${label}: ${reason.length}자 "${reason}"`);
    assert.ok(!/\d|원|후회|만족/.test(reason), `가격·단정 표현 금지: ${label}`);
  }
});

test("문장 예시", () => {
  assert.equal(judge(ans("이번 주", "없어요", "괜찮아요", "그래도 갖고 싶어요")).reason, "쓸 데가 있고 겹치지 않고 가격도 괜찮아요. 미룰 이유가 없어요");
  assert.equal(judge(ans("언젠가", "없어요", "괜찮아요", "그래도 갖고 싶어요")).reason, "오래 눈에 밟히고 세일이 없어도 갖고 싶다면, 진짜 마음이에요");
  assert.equal(judge(ans("이번 시즌", "없어요", "괜찮아요", "세일이라 끌리는 거예요")).reason, "세일 때문에 끌린다면, 다음 세일까지 기다려도 늦지 않아요");
  assert.equal(judge(ans("언젠가", "비슷한 게 있어요", "괜찮아요", "그래도 갖고 싶어요")).reason, "급하지 않고 비슷한 것도 있으니, 없어도 아쉽지 않을 거예요");
  assert.equal(judge(ans("이번 주", "없어요", "좀 비싸요", "그래도 갖고 싶어요")).reason, "바로 쓸 거라면, 기다리는 동안 못 쓰는 게 더 아까워요");
});

test("결정 키: 모든 조합에서 keys가 있고(기본값 제외), 그 질문들의 답이 규칙 조건과 맞는다", () => {
  for (const a of ALL) {
    const { keys } = judge(a);
    const rule = RULES.find((r) => r.when(a));
    if (!rule) { assert.deepEqual(keys, []); continue; }
    assert.ok(keys.length > 0, JSON.stringify(a));
    // 키로 지목한 질문의 답을 아무 다른 답으로 바꾸면 이 규칙은 더 이상 걸리지 않아야 한다
    for (const k of keys) {
      const other = QUESTIONS.find((q) => q.key === k)!.options.find((o) => o !== a[k])!;
      assert.ok(!rule.when({ ...a, [k]: other } as Answers), `${JSON.stringify(a)}: ${k}를 바꿔도 같은 규칙`);
    }
  }
});
