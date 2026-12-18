import { test } from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES } from "../lib/category.ts";
import { categoryFor, groupOf } from "../lib/group.ts";
import { questionsFor } from "../lib/questions.ts";

test("모든 카테고리가 질문 4개, 보기 3개(+1 / 0 / -1)", () => {
  for (const c of CATEGORIES) {
    const qs = questionsFor(c);
    assert.deepEqual(qs.map((q) => q.key), ["when", "have", "budget", "soldout"]);
    for (const q of qs) {
      assert.deepEqual(q.options.map((o) => o.points), [1, 0, -1], `${c} ${q.key}`);
      assert.equal(new Set(q.options.map((o) => o.code)).size, 3);
      for (const o of q.options) assert.match(o.code, /^[a-z]+$/);
    }
  }
});

test("패션 1번은 Figma 문구, 신발·가방은 동사와 물건 이름이 바뀐다", () => {
  const t = (n?: string) => questionsFor("fashion", n)[0].title.replace("\n", " ");
  assert.equal(t(), "이 옷, 이번 주에 바로 꺼내 입을 날이 있나요?");
  assert.equal(t("나이키 운동화"), "이 신발, 이번 주에 바로 꺼내 신을 날이 있나요?");
  assert.equal(t("레더 토트백"), "이 가방, 이번 주에 바로 꺼내 들 날이 있나요?");
});

test("카테고리 3묶음: 예산·품절 질문은 공통, 고른 묶음과 같으면 내부 카테고리를 유지", () => {
  assert.deepEqual(CATEGORIES.map(groupOf), ["fashion", "beauty", "home", "home", "beauty"]);
  assert.equal(categoryFor("home", "tech"), "tech");
  assert.equal(categoryFor("home", "fashion"), "living");
  assert.equal(categoryFor("beauty", "etc"), "etc");
  for (const c of CATEGORIES) assert.deepEqual(questionsFor(c).slice(2), questionsFor("fashion").slice(2));
});
