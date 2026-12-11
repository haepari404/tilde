import assert from "node:assert/strict";
import { test } from "node:test";
import { guessKind } from "../lib/kind.ts";
import { clampTarget, defaultTarget, discountTarget, nearestPercent } from "../lib/target.ts";

test("목표가 기본값과 범위", () => {
  assert.equal(defaultTarget(59000), 50000);
  assert.equal(defaultTarget(198000), 168000);
  assert.equal(defaultTarget(900), 900);
  assert.equal(defaultTarget(128000), 109000); // 15% 할인, 반올림
  assert.equal(defaultTarget(59000), discountTarget(59000, 15));
  assert.equal(clampTarget(60000, 59000), 59000);
  assert.equal(clampTarget(0, 59000), 1000);
});

test("슬라이더 목표가는 천 원 단위로 반올림한다 (5~50%, 5% 단위)", () => {
  const percents = Array.from({ length: 10 }, (_, i) => 5 + i * 5);
  assert.deepEqual(percents.map((p) => discountTarget(59000, p)), [56000, 53000, 50000, 47000, 44000, 41000, 38000, 35000, 32000, 30000]);
  assert.equal(discountTarget(128000, 10), 115000); // 115,200
  assert.equal(discountTarget(15000, 10), 14000); // 13,500은 올림
  assert.equal(discountTarget(900, 30), 900); // 가격보다 높아지지 않는다
  assert.equal(discountTarget(1500, 30), 1000); // 1,050 → 1,000
  assert.equal(discountTarget(3000, 5), 3000); // 2,850 → 3,000 (절약액 0원)
});

test("저장해 둔 목표가에서 가장 가까운 슬라이더 위치", () => {
  assert.equal(nearestPercent(90000, 128000), 30); // 29.7%
  assert.equal(nearestPercent(91000, 128000), 30); // 28.9%
  assert.equal(nearestPercent(108000, 128000), 15); // 15.6%
  assert.equal(nearestPercent(127000, 128000), 5); // 0.8% → 최소 5%
  assert.equal(nearestPercent(1000, 128000), 50); // 99% → 최대 50%
  assert.equal(nearestPercent(59000, 59000), 5);
});

test("상품명으로 종류 추측", () => {
  const cases = {
    "크롭 가디건": "cardigan", "니트 가디건": "cardigan", "니트 스커트": "skirt", "싱글 롱 코트": "coat",
    "와이드 데님 팬츠": "pants", "오버핏 반팔티": "tee", "미니 레더 숄더백": "bag", "레더 로우 스니커즈": "shoe",
    "케이블 라운드 니트": "knit", "향수": "tag", "백아이보리 머플러": "tag",
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(guessKind(name), kind, name);
});
