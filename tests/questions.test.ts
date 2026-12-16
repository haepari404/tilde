import { test } from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES } from "../lib/category.ts";
import { questionsFor } from "../lib/questions.ts";

const TITLES: Record<string, [string, string]> = {
  fashion: ["비슷한 걸 이미 갖고 있어요?", "얼마나 자주 입을 것 같아요?"],
  beauty: ["지금 쓰는 게 얼마나 남았어요?", "얼마나 자주 바를 것 같아요?"],
  tech: ["지금 쓰는 기기는 어때요?", "얼마나 자주 쓸 것 같아요?"],
  living: ["둘 자리가 정해져 있어요?", "얼마나 자주 쓸 것 같아요?"],
  etc: ["비슷한 게 이미 있어요?", "얼마나 자주 쓸 것 같아요?"],
};

test("모든 카테고리가 질문 5개를 돌려주고 2·3번 제목만 다르다", () => {
  const base = questionsFor("fashion");
  for (const c of CATEGORIES) {
    const qs = questionsFor(c);
    assert.deepEqual(qs.map((q) => q.key), ["when", "have", "use", "mind", "budget"]);
    assert.equal(qs[1].title, TITLES[c][0], c);
    assert.equal(qs[2].title, TITLES[c][1], c);
    for (const i of [0, 3, 4]) assert.deepEqual(qs[i], base[i], `${c} ${i + 1}번`);
  }
});

test("code는 질문 안에서 겹치지 않고, 모든 질문에 '왜 물어요?'가 있다", () => {
  for (const c of CATEGORIES)
    for (const q of questionsFor(c)) {
      const codes = q.options.map((o) => o.code);
      assert.equal(new Set(codes).size, codes.length, `${c} ${q.key}`);
      assert.ok(q.why.length > 0);
      for (const o of q.options) assert.match(o.code, /^[a-z]+$/);
    }
});

test("점수와 사용 횟수: 3번은 uses만, 나머지는 points만, 4번은 몇 주 넘었어요만 날짜 없을 때 −1", () => {
  for (const c of CATEGORIES) {
    const [when, have, use, mind, budget] = questionsFor(c);
    for (const q of [when, have, mind, budget]) for (const o of q.options) assert.ok(o.points !== undefined && o.uses === undefined);
    for (const o of use.options) assert.ok(o.uses !== undefined && o.points === undefined);
    assert.deepEqual(use.options.map((o) => o.code), ["often", "sometimes", "rarely"]);
    assert.deepEqual(mind.options.map((o) => [o.code, o.points, o.pointsIfNoDate]), [["today", 0, undefined], ["days", 1, undefined], ["weeks", 1, -1]]);
  }
  assert.deepEqual(questionsFor("tech")[2].options.map((o) => o.uses), [600, 200, 30]);
  assert.deepEqual(questionsFor("beauty")[2].options.map((o) => o.uses), [120, 40, 15]);
  assert.deepEqual(questionsFor("fashion")[1].options.map((o) => o.points), [1, 0, -2]);
});
