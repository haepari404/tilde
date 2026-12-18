import assert from "node:assert/strict";
import { test } from "node:test";
import { CATEGORIES } from "../lib/category.ts";
import { judge3, type Answers3 } from "../lib/judge3.ts";
import type { Code } from "../lib/questions.ts";

const A = (s: string): Answers3 => {
  const [q1, q2, q3, q4] = s.split("·") as Code[];
  return { q1, q2, q3, q4 };
};
const CODES: Code[] = ["1", "2", "3"];
const ALL: Answers3[] = CODES.flatMap((q1) => CODES.flatMap((q2) => CODES.flatMap((q3) => CODES.map((q4) => ({ q1, q2, q3, q4 })))));

test("카테고리마다 81가지: buy 11 / wait 37 / skip 33", () => {
  assert.equal(ALL.length, 81);
  for (const c of CATEGORIES) {
    const count = { buy: 0, wait: 0, skip: 0 };
    for (const a of ALL) count[judge3(c, a).verdict]++;
    assert.deepEqual(count, { buy: 11, wait: 37, skip: 33 }, c);
  }
});

test("예시 판정", () => {
  const cases = { "1·1·1·1": "buy", "1·1·3·1": "wait", "1·1·3·3": "skip", "3·3·1·1": "skip", "2·2·2·1": "wait", "2·2·1·1": "buy" };
  for (const [a, want] of Object.entries(cases)) assert.equal(judge3("living", A(a)).verdict, want, a);
});

test("모든 이유는 '요.'로 끝나고 금지어가 없으며 칩은 2개, rows는 4개", () => {
  for (const c of CATEGORIES)
    for (const name of ["", "운동화", "토트백"])
      for (const a of ALL) {
        const r = judge3(c, a, name);
        assert.ok(r.reason.endsWith("요."), r.reason);
        assert.doesNotMatch([r.label, r.reason, ...r.chips].join(" "), /손해|짐|아까|비싸|불편|넘었|큰 금액|undefined|#/);
        assert.equal(r.chips.length, 2);
        assert.equal(r.rows.length, 4);
      }
});

test("1·1·1·1의 문구·이유·칩·rows", () => {
  const r = judge3("living", A("1·1·1·1"));
  assert.equal(r.label, "지금 사도 괜찮아요");
  assert.equal(r.reason, "받자마자 바로 쓸 자리가 분명하고 품절되면 아쉬울 만큼 마음에 남은 상태예요.");
  assert.deepEqual(r.chips, ["바로 쓸 자리 있음", "품절되면 꼭 찾음"]);
  assert.deepEqual(r.rows[0], { topic: "둘 자리", answerLabel: "받자마자 바로 꺼내 쓸 자리가 있어요", lean: "사는 쪽" });
});

test("이유 조각 고르기: Q1·Q2는 더 부정적인 쪽(같으면 Q1), 예산이 빡빡하면 Q3 조각", () => {
  assert.deepEqual(judge3("fashion", A("1·2·3·1")).chips, ["핏·소재 다름", "이번 달은 빡빡함"]);
  assert.deepEqual(judge3("fashion", A("2·2·2·3")).chips, ["일정 맞으면 입음", "품절돼도 괜찮음"]);
});
