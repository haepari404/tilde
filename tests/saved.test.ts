import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSaved, upsertSaved } from "../lib/saved.ts";
import type { SavedItem } from "../lib/types.ts";

const answers = { when: "이번 주", similar: "없어요", price: "괜찮아요" };
const base = { name: "가디건", price: 59000, mall: "무신사", answers, decidedAt: 1 };

test("verdict가 없던 예전 저장값은 기다려요로 읽는다", () => {
  const [item] = parseSaved(JSON.stringify([{ ...base, id: "a", targetPrice: 50000 }]));
  assert.equal(item.verdict, "wait");
  assert.equal(item.targetPrice, 50000);
});

test("지금 사요 항목을 읽고 오래된 것부터 정렬한다", () => {
  const list = parseSaved(
    JSON.stringify([
      { ...base, id: "new", decidedAt: 9, verdict: "buy" },
      { ...base, id: "old", decidedAt: 2, verdict: "wait" },
    ]),
  );
  assert.deepEqual(list.map((s) => [s.id, s.verdict]), [["old", "wait"], ["new", "buy"]]);
});

test("망가진 값은 빈 목록이다", () => {
  assert.deepEqual(parseSaved("{"), []);
  assert.deepEqual(parseSaved(null), []);
  assert.deepEqual(parseSaved(JSON.stringify([{ id: 1 }, "x"])), []);
});

test("같은 상품을 다시 저장하면 덮어쓴다", () => {
  const first = { ...base, id: "a", verdict: "wait" } as SavedItem;
  const next = { ...first, verdict: "buy", decidedAt: 5 } as SavedItem;
  const list = upsertSaved([first], next);
  assert.equal(list.length, 1);
  assert.equal(list[0].verdict, "buy");
});
