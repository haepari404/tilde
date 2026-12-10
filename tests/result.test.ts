import assert from "node:assert/strict";
import { test } from "node:test";
import { guessKind } from "../lib/kind.ts";
import { clampTarget, defaultTarget } from "../lib/target.ts";

test("목표가 기본값과 범위", () => {
  assert.equal(defaultTarget(59000), 50000);
  assert.equal(defaultTarget(198000), 168000);
  assert.equal(defaultTarget(900), 900);
  assert.equal(clampTarget(60000, 59000), 59000);
  assert.equal(clampTarget(0, 59000), 1000);
});

test("상품명으로 종류 추측", () => {
  const cases = {
    "크롭 가디건": "cardigan", "니트 가디건": "cardigan", "니트 스커트": "skirt", "싱글 롱 코트": "coat",
    "와이드 데님 팬츠": "pants", "오버핏 반팔티": "tee", "미니 레더 숄더백": "bag", "레더 로우 스니커즈": "shoe",
    "케이블 라운드 니트": "knit", "향수": "tag", "백아이보리 머플러": "tag",
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(guessKind(name), kind, name);
});
