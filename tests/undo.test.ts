import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSaved, removeSaved, saveItem } from "../lib/saved.ts";
import type { SavedItem } from "../lib/types.ts";
import { queueUndo, takeUndo } from "../lib/undo.ts";

const storage = () => {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
};
Object.assign(globalThis, { localStorage: storage(), sessionStorage: storage() });

const item = (id: string, decidedAt: number): SavedItem => ({
  id,
  name: id,
  price: 59000,
  mall: "무신사",
  decidedAt,
  verdict: "wait",
  targetPrice: 50000,
  answers: { when: "이번 시즌", similar: "없어요", price: "좀 비싸요", sale: "그래도 갖고 싶어요" },
});

test("뺀 상품을 다시 저장하면 모든 값이 그대로이고 원래 자리로 돌아온다", () => {
  for (const [id, at] of [["a", 1], ["b", 2], ["c", 3]] as const) saveItem(item(id, at));
  const before = loadSaved();
  queueUndo(before[1]);
  removeSaved("b");

  const restored = takeUndo();
  assert.deepEqual(restored, before[1]);
  assert.equal(takeUndo(), null); // 한 번만 읽는다
  saveItem(restored!);
  assert.deepEqual(loadSaved(), before);
});
