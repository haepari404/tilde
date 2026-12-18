import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanItems } from "../lib/capture.ts";

const item = (extra: object) => ({ name: "니트", price: 59000, mall: "무신사", category: "fashion", ...extra });

test("가격은 1원 이상 1억 미만의 숫자만, 반올림한 정수", () => {
  for (const price of ["59000", -1, 0, 1e8, 1e9, NaN, null, undefined]) assert.equal(cleanItems([item({ price })])[0].price, null, String(price));
  assert.equal(cleanItems([item({ price: 59000.4 })])[0].price, 59000);
});

test("모르는 쇼핑몰은 기타, 카테고리가 없으면 이름으로 추측", () => {
  assert.equal(cleanItems([item({ mall: "쿠팡" })])[0].mall, "기타");
  assert.equal(cleanItems([item({ name: "울 가디건", category: undefined })])[0].category, "fashion");
});

test("이름은 다듬어 60자까지, 빈 이름은 버리고 최대 5개", () => {
  assert.equal(cleanItems([item({ name: `  ${"가".repeat(80)}  ` })])[0].name, "가".repeat(60));
  assert.deepEqual(cleanItems([item({ name: "   " }), item({ name: 3 }), null]), []);
  assert.equal(cleanItems(Array.from({ length: 7 }, () => item({}))).length, 5);
  assert.deepEqual(cleanItems("상품"), []);
});
