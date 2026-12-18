import { test } from "node:test";
import assert from "node:assert/strict";
import { guessCategory } from "../lib/category.ts";
import { parseSaved } from "../lib/saved.ts";

test("상품명으로 카테고리를 추측한다", () => {
  const cases: [string, string][] = [
    ["울 블렌드 크롭 가디건", "fashion"],
    ["무선 이어폰", "living"],
    ["전기 그릴", "living"],
    ["수분 크림", "beauty"],
    ["니트 스커트", "fashion"],
    ["기프트카드", "living"],
    ["", "living"],
    ["가죽 벨트", "fashion"],
    ["립 틴트", "beauty"],
    ["기계식 키보드", "living"],
  ];
  for (const [name, want] of cases) assert.equal(guessCategory(name), want, name);
});

test("가장 뒤에서 끝나는 단어를 따른다", () => {
  assert.equal(guessCategory("니트 무늬 머그"), "living");
  assert.equal(guessCategory("에어팟 케이스 파우치"), "fashion");
});

test("예전 저장 상품은 읽을 때 category를 채우고, 있으면 그대로 둔다", () => {
  const base = { id: "a", name: "수분 크림", price: 1000, mall: "무신사", decidedAt: 1, answers: {}, verdict: "wait" };
  const [old] = parseSaved(JSON.stringify([base]));
  assert.equal(old.category, "beauty");
  const [kept] = parseSaved(JSON.stringify([{ ...base, category: "fashion" }]));
  assert.equal(kept.category, "fashion");
  for (const category of ["tech", "etc"]) assert.equal(parseSaved(JSON.stringify([{ ...base, category }]))[0].category, "living", category);
  const [bad] = parseSaved(JSON.stringify([{ ...base, category: "zzz" }]));
  assert.equal(bad.category, "beauty");
});
