import assert from "node:assert/strict";
import test from "node:test";
import { answerLabels, waitNote } from "../lib/chips.ts";
import { answersOf, parseSaved } from "../lib/saved.ts";
import { QUESTIONS } from "../lib/types.ts";

test("내 답 칩은 '비슷한 거'가 아니라 '비슷한 게'로 쓴다", () => {
  const labels = (similar: "없어요" | "비슷한 게 있어요") => answerLabels({ when: "이번 주", similar, price: "괜찮아요" });
  assert.equal(labels("없어요")[1], "비슷한 게 없어요");
  assert.equal(labels("비슷한 게 있어요")[1], "비슷한 게 있어요");
  assert.equal(QUESTIONS[1].title, "비슷한 게 이미 있어요?");
  assert.ok(![...labels("없어요"), ...labels("비슷한 게 있어요"), QUESTIONS[1].title].some((t) => t.includes("비슷한 거")));
});

test("기다려요 설명 한 줄: 목표가와 직접 확인 안내만, 알림·자동 판정 말은 없다", () => {
  const note = waitNote(50000);
  assert.equal(note, "50,000원 이하로 내려가면 그때 사도 괜찮아요. 가격은 직접 확인해 주세요");
  assert.ok(!/알림|자동|알려/.test(note));
});

test("저장된 답이 올바르면 결과를 다시 만들 수 있고, 답이 없거나 틀리면 null", () => {
  const base = { name: "니트", price: 59000, mall: "무신사", verdict: "wait", targetPrice: 50000 };
  const answers = { when: "이번 시즌", similar: "없어요", price: "좀 비싸요" };
  const list = parseSaved(
    JSON.stringify([
      { ...base, id: "ok", decidedAt: 1, answers },
      { ...base, id: "none", decidedAt: 2 },
      { ...base, id: "bad", decidedAt: 3, answers: { ...answers, when: "내일" } },
    ]),
  );
  const byId = (id: string) => list.find((s) => s.id === id)!;
  assert.deepEqual(answersOf(byId("ok")), answers);
  assert.equal(answersOf(byId("none")), null);
  assert.equal(answersOf(byId("bad")), null);
});

test("없어진 '세일 기다리는 중'으로 저장한 상품은 '좀 비싸요'로 읽고, 답 없음이 되지 않는다", () => {
  const answers = { when: "이번 시즌", similar: "없어요", price: "세일 기다리는 중" };
  const [item] = parseSaved(JSON.stringify([{ id: "old", name: "니트", price: 59000, mall: "무신사", verdict: "wait", decidedAt: 1, answers }]));
  assert.deepEqual(answersOf(item), { ...answers, price: "좀 비싸요" });
  assert.equal(answerLabels(answersOf(item)!)[2], "가격이 좀 비싸요");
});
