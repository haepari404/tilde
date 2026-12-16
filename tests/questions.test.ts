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

test("모든 카테고리가 질문 5개를 돌려주고 1·2·3번 제목만 다르다 (1번은 동사만)", () => {
  const base = questionsFor("fashion");
  for (const c of CATEGORIES) {
    const qs = questionsFor(c);
    assert.deepEqual(qs.map((q) => q.key), ["when", "have", "use", "mind", "budget"]);
    assert.equal(qs[1].title, TITLES[c][0], c);
    assert.equal(qs[2].title, TITLES[c][1], c);
    assert.deepEqual(qs[0].options, base[0].options, `${c} 1번 보기`);
    for (const i of [3, 4]) assert.deepEqual(qs[i], base[i], `${c} ${i + 1}번`);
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

test("점수와 사용 횟수: 3번은 uses만, 나머지는 points만, 4번은 몇 주 지났어요만 날짜 없을 때 −1", () => {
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

test("1번 질문 제목은 카테고리 동사를 따른다 (니트=입을, 립=바를, 이어폰=쓸)", () => {
  assert.equal(questionsFor("fashion")[0].title, "언제 입을 것 같아요?");
  assert.equal(questionsFor("beauty")[0].title, "언제 바를 것 같아요?");
  for (const c of ["tech", "living", "etc"] as const) assert.equal(questionsFor(c)[0].title, "언제 쓸 것 같아요?");
});

test("신발은 '신을', 가방은 '들', 맨 뒤 단어를 따르고 나머지 패션은 '입을'", () => {
  const t = (n: string) => questionsFor("fashion", n)[0].title;
  assert.equal(t("나이키 운동화"), "언제 신을 것 같아요?");
  assert.equal(t("레더 토트백"), "언제 들 것 같아요?");
  assert.equal(t("니트 가방"), "언제 들 것 같아요?");
  assert.equal(t("니트"), "언제 입을 것 같아요?");
  assert.equal(questionsFor("beauty", "가방 립")[0].title, "언제 바를 것 같아요?");
});
