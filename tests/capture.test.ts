import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanItems, DEVICE_DAILY_CAP, editedFields, nextCount } from "../lib/capture.ts";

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

test("기기 하루 횟수: 같은 날은 하나씩, 날짜가 바뀌거나 값이 이상하면 1부터", () => {
  assert.deepEqual(nextCount(null, "2026-12-19"), { day: "2026-12-19", n: 1 });
  assert.deepEqual(nextCount({ day: "2026-12-19", n: 3 }, "2026-12-19"), { day: "2026-12-19", n: 4 });
  assert.deepEqual(nextCount({ day: "2026-12-18", n: 20 }, "2026-12-19"), { day: "2026-12-19", n: 1 });
  for (const bad of [{ day: "2026-12-19", n: "3" }, { day: "2026-12-19", n: -5 }, "x"]) assert.equal(nextCount(bad, "2026-12-19").n, 1);
  assert.equal(DEVICE_DAILY_CAP, 20);
  assert.ok(nextCount({ day: "d", n: DEVICE_DAILY_CAP }, "d").n > DEVICE_DAILY_CAP);
});

test("바뀐 칸: 상품명 앞뒤 공백은 무시, 못 읽은 가격을 넣으면 price", () => {
  const ai = { name: "니트", price: 59000, mall: "무신사", category: "fashion" } as const;
  assert.deepEqual(editedFields(ai, { ...ai, name: "  니트 " }), []);
  assert.deepEqual(editedFields(ai, { name: "가디건", price: 49000, mall: "29CM", category: "living" }), ["name", "price", "mall", "category"]);
  assert.deepEqual(editedFields({ ...ai, price: null }, { ...ai }), ["price"]);
});
