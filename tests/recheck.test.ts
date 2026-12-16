import assert from "node:assert/strict";
import test from "node:test";
import { recheckCard, recheckSaved, recheckable, savedCard } from "../lib/recheck.ts";
import { parseSaved } from "../lib/saved.ts";
import { recheckCode, rejudgeProps } from "../lib/tracking.ts";
import type { SavedItem } from "../lib/types.ts";

const answers = { when: "이번 시즌", similar: "없어요", price: "좀 비싸요" } as const;
const wait = { id: "w", name: "싱글 롱 코트", price: 128000, mall: "29CM", answers, decidedAt: 1, verdict: "wait", targetPrice: 90000 } as SavedItem;
const target = wait as SavedItem & { targetPrice: number };

test("질문 1개로 다시 판단하는 건 목표가가 있고 답이 온전한 기다려요뿐", () => {
  assert.equal(recheckable(wait), true);
  assert.equal(recheckable({ ...wait, verdict: "buy" }), false);
  assert.equal(recheckable({ ...wait, targetPrice: undefined }), false);
  assert.equal(recheckable({ ...wait, answers: { ...answers, when: "내일" } as never }), false);
});

test("내려갔어요: 지금 사요, 목표가를 말하는 문장, 칩에 마음·비슷한 게 + 내려갔어요", () => {
  const card = recheckCard(target, "dropped");
  assert.equal(card.verdict, "지금 사요");
  assert.equal(card.reason, "목표가 90,000원보다 싸졌어요");
  assert.deepEqual(card.highlight, [false, false, true]); // 내려갔어요 칩만 강조
  assert.deepEqual(card.chips, ["이번 시즌에 잘 쓸 것 같아요", "비슷한 게 없어요", "목표가 이하로 내려갔어요"]);
  const saved = recheckSaved(target, "dropped", 99);
  assert.deepEqual([saved.verdict, saved.decidedAt, saved.droppedBelowTarget, saved.targetPrice], ["buy", 99, true, 90000]);
});

test("그대로예요: 기다려요 유지, 목표가 그대로, 저장 시각만 갱신, 알림·자동 판정 말 없음", () => {
  const card = recheckCard(target, "same");
  assert.equal(card.verdict, "기다려요");
  assert.equal(card.note, "90,000원 이하로 내려가면 그때 사도 괜찮아요. 가격은 직접 확인해 주세요");
  assert.deepEqual(card.chips, ["이번 시즌에 잘 쓸 것 같아요", "비슷한 게 없어요", "가격이 좀 비싸요"]);
  assert.ok(![card.reason, card.note].join(" ").match(/알림|자동|알려/));
  const saved = recheckSaved(target, "same", 99);
  assert.deepEqual([saved.verdict, saved.decidedAt, saved.targetPrice, saved.droppedBelowTarget], ["wait", 99, 90000, undefined]);
});

test("내려갔어요로 바뀐 상품은 저장 결과 화면에서도 답으로 다시 계산하지 않는다", () => {
  const dropped = recheckSaved(target, "dropped", 5);
  const [read] = parseSaved(JSON.stringify([dropped])); // 저장했다가 읽어도 표시가 남는다
  const card = savedCard(read)!;
  assert.equal(card.verdict, "지금 사요");
  assert.equal(card.reason, "목표가 90,000원보다 싸졌어요");
  assert.equal(savedCard(wait)!.verdict, "기다려요"); // 표시가 없으면 원래대로 답으로 계산
  assert.equal(savedCard({ ...wait, answers: undefined } as never), null);
});

test("is_rejudge는 다시 판단 흐름에서만 true로 붙고, 첫 흐름에는 아예 없다", () => {
  assert.deepEqual(rejudgeProps(true), { is_rejudge: true });
  assert.deepEqual(rejudgeProps(false), {});
  assert.deepEqual(rejudgeProps(undefined), {});
  assert.deepEqual([recheckCode("dropped"), recheckCode("same"), recheckCode("check")], ["price_dropped", "price_same", "check_shop"]);
});

test("예전에 '기다려요'로 저장한 상품은 규칙이 바뀌어도 저장 결과와 다시 판단에서 기다려요로 보인다", () => {
  for (const price of ["세일 기다리는 중", "좀 비싸요"]) {
    const old = { ...target, answers: { when: "이번 주", similar: "없어요", price } as never };
    for (const card of [savedCard(old)!, recheckCard(old, "same")]) {
      assert.equal(card.verdict, "기다려요");
      assert.equal(card.reason, "쓸 데는 분명하지만 가격이 걸려요. 목표가까지 기다려 봐요");
    }
  }
});

test("4번째 답이 있는 상품의 다시 판단 카드: 칩 4개, 내려갔어요는 가격 칩 자리를 바꿔 맨 뒤에 두고 그 칩만 강조", () => {
  const full = { ...target, answers: { ...answers, sale: "그래도 갖고 싶어요" } } as SavedItem & { targetPrice: number };
  const same = recheckCard(full, "same");
  assert.equal(same.chips.length, 4);
  assert.equal(same.chips[3], "세일이 끝나도 갖고 싶어요");
  const dropped = recheckCard(full, "dropped");
  assert.deepEqual(dropped.chips, ["이번 시즌에 잘 쓸 것 같아요", "비슷한 게 없어요", "세일이 끝나도 갖고 싶어요", "목표가 이하로 내려갔어요"]);
  assert.deepEqual(dropped.highlight, [false, false, false, true]);
});

test("예전에 '기다려요'였던 언젠가 + 없어요 + 괜찮아요는 새 규칙에서 지금 사요여도 저장한 대로 기다려요", () => {
  const old = { ...target, answers: { when: "언젠가", similar: "없어요", price: "괜찮아요" } } as SavedItem & { targetPrice: number };
  for (const card of [savedCard(old)!, recheckCard(old, "same")]) {
    assert.equal(card.verdict, "기다려요");
    assert.equal(card.reason, "필요해서보다 눈에 밟혀서라면, 며칠 두면 마음이 정리돼요");
    assert.equal(card.chips.length, 3);
  }
});

// ---- 새 질문(qset 2)으로 저장한 상품 ----
const v2answers = { when: "month", have: "none", use: "sometimes", mind: "today", budget: "tight" };
const v2 = {
  id: "n", name: "울 블렌드 크롭 가디건", price: 59000, mall: "무신사", category: "fashion", answers: v2answers, qset: 2,
  reason: "저장할 때의 문장이에요", keys: ["when", "budget"], decidedAt: 1, verdict: "wait", targetPrice: 50000,
} as SavedItem;
const v2target = v2 as SavedItem & { targetPrice: number };

test("새 상품: 저장 목록·저장된 결과는 다시 계산하지 않고 저장된 문장·강조를 그대로 보여준다", () => {
  const [read] = parseSaved(JSON.stringify([v2])); // 저장했다가 읽어도 그대로
  assert.equal(read.qset, 2);
  const card = savedCard(read)!;
  assert.deepEqual([card.verdict, card.reason], ["기다려요", "저장할 때의 문장이에요"]);
  assert.deepEqual(card.highlight, [true, false, false, false, true]);
  assert.deepEqual(card.chips, ["한 달 안에 입을 거예요", "없어요", "가끔 입을 것 같아요", "오늘 처음 봤어요", "예산이 넉넉하진 않아요"]);
  assert.equal(card.note, "50,000원 이하로 내려가면 그때 사도 괜찮아요. 가격은 직접 확인해 주세요");
  assert.equal(savedCard({ ...v2, verdict: "buy", targetPrice: undefined })!.verdict, "지금 사요");
});

test("새 상품 다시 판단(질문 1개): 내려갔어요는 새 칩 5개 + 내려갔어요(강조), 그대로예요는 저장된 문장", () => {
  assert.equal(recheckable(v2), true);
  const dropped = recheckCard(v2target, "dropped");
  assert.equal(dropped.verdict, "지금 사요");
  assert.equal(dropped.reason, "목표가 50,000원보다 싸졌어요");
  assert.equal(dropped.chips.length, 6);
  assert.equal(dropped.chips[5], "목표가 이하로 내려갔어요");
  assert.deepEqual(dropped.highlight, [false, false, false, false, false, true]);
  const same = recheckCard(v2target, "same");
  assert.deepEqual([same.verdict, same.reason], ["기다려요", "저장할 때의 문장이에요"]);
  const saved = recheckSaved(v2target, "dropped", 9);
  assert.deepEqual([saved.verdict, saved.qset, saved.reason], ["buy", 2, "저장할 때의 문장이에요"]);
  assert.equal(savedCard(saved)!.reason, "목표가 50,000원보다 싸졌어요");
});

test("새 상품이어도 답이 망가졌으면(예전 상품도 아니면) 결과를 만들지 않는다", () => {
  const broken = { ...v2, answers: { ...v2answers, use: "daily" } } as SavedItem;
  assert.equal(savedCard(broken), null);
  assert.equal(recheckable(broken), false);
});

test("예전 상품(qset 없음)은 예전 판정·칩·이유 그대로, 세일·시즌 칩은 그 사람이 고른 답이라 남긴다", () => {
  const old = { ...wait, answers: { ...answers, sale: "세일이라 끌리는 거예요" } } as SavedItem;
  const card = savedCard(old)!;
  assert.deepEqual(card.chips, ["이번 시즌에 잘 쓸 것 같아요", "비슷한 게 없어요", "가격이 좀 비싸요", "세일이라 끌려요"]);
  assert.equal(card.verdict, "기다려요");
  assert.equal("tip" in card, false); // 세일 시기 문구는 어디에도 없다
});
