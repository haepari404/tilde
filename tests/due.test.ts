import assert from "node:assert/strict";
import { test } from "node:test";
import { isDue } from "../lib/due.ts";

const HOUR = 60 * 60 * 1000;

test("48시간이 지난 기다리는 상품만 다시 물어볼 때 (경계: 47시간 / 48시간)", () => {
  const now = 1_000 * HOUR;
  const wait = (hoursAgo: number) => ({ verdict: "wait" as const, decidedAt: now - hoursAgo * HOUR });
  assert.equal(isDue(wait(47), now), false);
  assert.equal(isDue({ verdict: "wait", decidedAt: now - 48 * HOUR + 1 }, now), false);
  assert.equal(isDue(wait(48), now), true);
  assert.equal(isDue(wait(100), now), true);
  assert.equal(isDue({ ...wait(100), verdict: "buy" }, now), false); // 지금 사요는 묻지 않는다
  assert.equal(isDue(wait(0), now), false); // "그대로예요"로 시각이 갱신되면 다시 48시간 뒤
});
