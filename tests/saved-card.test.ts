import assert from "node:assert/strict";
import { test } from "node:test";
import { savedCard, summaryChip } from "../lib/card.ts";
import { parseSaved } from "../lib/saved.ts";

const base = { id: "a", name: "니트", price: 59000, mall: "무신사", category: "fashion", decidedAt: 1, verdict: "skip" };
const read = (extra: object) => savedCard(parseSaved(JSON.stringify([{ ...base, ...extra }]))[0])!;

test("저장한 결과는 저장한 판정·문장 그대로, 지금 질문의 답이면 펼쳐 보기", () => {
  const card = read({ qset: 3, answers: { when: "3", have: "3", budget: "3", soldout: "3" }, reason: "저장한 문장", chips: ["가", "나"] });
  assert.deepEqual([card.verdict, card.reason, card.chips], ["안 사도 돼요", "저장한 문장", ["가", "나"]]);
  assert.deepEqual(card.rows!.map((r) => r.lean), ["쉬어 가는 쪽", "쉬어 가는 쪽", "쉬어 가는 쪽", "쉬어 가는 쪽"]);
});

test("질문 5개(qset 2)로 저장한 것은 문장만 보여 준다", () => {
  const card = read({ qset: 2, reason: "예전 문장", answers: { when: "now", have: "none", use: "often", mind: "days", budget: "ok" } });
  assert.deepEqual([card.reason, card.chips, card.rows], ["예전 문장", [], undefined]);
});

test("목록의 칩: 기다려도는 기다린 이유, 나머지와 예전 상품은 첫 칩", () => {
  const answers = { when: "1", have: "1", budget: "3", soldout: "1" };
  const chip = (extra: object) => {
    const [item] = parseSaved(JSON.stringify([{ ...base, qset: 3, answers, reason: "문장", chips: ["입을 날 있음", "이번 달은 빡빡함"], ...extra }]));
    return summaryChip(item, savedCard(item)!);
  };
  assert.equal(chip({ verdict: "wait" }), "이번 달은 빡빡함");
  assert.equal(chip({ verdict: "buy" }), "입을 날 있음");
  assert.equal(chip({ verdict: "wait", qset: 2 }), "입을 날 있음");
});
