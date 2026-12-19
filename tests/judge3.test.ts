import assert from "node:assert/strict";
import { test } from "node:test";
import { CATEGORIES } from "../lib/category.ts";
import { judge3, type Answers3 } from "../lib/judge3.ts";
import { questionsFor, type Code } from "../lib/questions.ts";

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

test("모든 조합: 이유는 '요.'로 끝나고 금지어가 없으며, 판정 방향에 맞는 답의 칩만 쓴다", () => {
  for (const c of CATEGORIES)
    for (const name of ["", "운동화", "토트백"])
      for (const a of ALL) {
        const r = judge3(c, a, name);
        const codes = [a.q1, a.q2, a.q3, a.q4];
        assert.ok(r.reason.endsWith("요."), r.reason);
        assert.doesNotMatch([r.label, r.reason, ...r.chips].join(" "), /손해|짐|아까|비싸|불편|넘었|큰 금액|undefined|#/);
        const questions = questionsFor(c, name);
        const usedCodes = r.chips.map((chip) => codes[questions.findIndex((q, i) => q.options.find((o) => o.code === codes[i])!.chip === chip)]);
        const values = codes.map(Number);
        if (r.verdict === "buy") assert.deepEqual(usedCodes, ["1", "1"], r.reason);
        else if (r.verdict === "skip") assert.deepEqual(usedCodes, ["3", "3"], r.reason);
        else {
          // 앞은 가장 긍정, 뒤는 가장 부정. 3이 있을 때만 "~지만,"으로 잇는다
          assert.deepEqual(usedCodes.map(Number), [Math.min(...values), Math.max(...values)], r.reason);
          assert.equal(r.reason.includes("지만, "), codes.includes("3"), r.reason);
        }
        assert.equal(r.chips.length, 2);
        assert.ok(r.reason.split("지만").length <= 2, r.reason);
        if (a.q3 === "3") assert.ok(r.chips.includes("이번 달은 빡빡함"), r.reason);
        assert.equal(r.rows.length, 4);
      }
});

test("1·1·1·1의 문구·이유·칩·rows", () => {
  const r = judge3("living", A("1·1·1·1"));
  assert.equal(r.label, "지금 사도 괜찮아요");
  assert.equal(r.reason, "받자마자 바로 쓸 자리가 분명하고, 품절되면 아쉬울 만큼 마음에 남은 상태예요.");
  assert.deepEqual(r.chips, ["바로 쓸 자리 있음", "품절되면 꼭 찾음"]);
  assert.deepEqual(r.rows[0], { topic: "둘 자리", answerLabel: "받자마자 바로 꺼내 쓸 자리가 있어요", lean: "사는 쪽" });
});

test("이유 조각 고르기 예시", () => {
  const reason = (s: string) => judge3("living", A(s)).reason;
  assert.equal(reason("3·3·1·1"), "어디에 둘지 아직 안 그려지고, 이미 비슷한 용도의 물건이 있어요.");
  assert.equal(reason("1·1·3·3"), "이번 달 예산은 넉넉하진 않고, 품절돼도 크게 아쉽지 않은 정도예요.");
  assert.equal(reason("1·1·3·1"), "받자마자 바로 쓸 자리가 분명하지만, 이번 달 예산은 넉넉하진 않아요.");
  assert.equal(reason("2·2·2·1"), "품절되면 아쉬울 만큼 마음에 남은 상태이고, 상황이 맞으면 잘 쓸 것 같아요.");
  assert.equal(judge3("fashion", A("1·1·3·1")).reason, "이번 주 바로 입을 자리가 있지만, 이번 달 예산은 넉넉하진 않아요.");
  assert.equal(reason("2·2·1·1"), "예산도 무리 없는 선이고, 품절되면 아쉬울 만큼 마음에 남은 상태예요.");
});

test("안 사도: 쉼표로 잇고 뒤의 예산 조각은 '예산도'", () => {
  assert.equal(judge3("living", A("3·1·3·1")).reason, "어디에 둘지 아직 안 그려지고, 이번 달 예산도 넉넉하진 않아요.");
});
