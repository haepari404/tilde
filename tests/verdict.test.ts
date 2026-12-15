import assert from "node:assert/strict";
import { test } from "node:test";
import { QUESTIONS, type Answers } from "../lib/types.ts";
import { judge } from "../lib/verdict.ts";

// 행: 언제 / 비슷한 것, 열: 괜찮아요, 좀 비싸요  (B=지금 사요, W=기다려요, N=안 사도 돼요)
const TABLE: Record<string, string> = {
  "이번 주/없어요": "BB",
  "이번 주/비슷한 게 있어요": "WW",
  "이번 시즌/없어요": "BW",
  "이번 시즌/비슷한 게 있어요": "WW",
  "언젠가/없어요": "WW",
  "언젠가/비슷한 게 있어요": "NN",
};
const CODE = { "지금 사요": "B", 기다려요: "W", "안 사도 돼요": "N" };

test("12가지 답 조합의 결론", () => {
  const [when, similar, price] = QUESTIONS;
  for (const w of when.options) {
    for (const s of similar.options) {
      const got = price.options
        .map((p) => CODE[judge({ when: w, similar: s, price: p } as Answers).verdict])
        .join("");
      assert.equal(got, TABLE[`${w}/${s}`], `${w}/${s}`);
    }
  }
});

test("12가지 조합 모두 이유 문장이 있고, 길이·표현 기준을 지킨다", () => {
  const [when, similar, price] = QUESTIONS;
  let count = 0;
  for (const w of when.options) for (const s2 of similar.options) for (const p of price.options) {
    const { verdict, reason } = judge({ when: w, similar: s2, price: p } as Answers);
    const label = `${w}/${s2}/${p}`;
    assert.ok(reason, `문장 없음: ${label}`);
    // 안 사도 돼요는 뒤에 "{쇼핑몰} 찜에서 지워도 괜찮아요"가 붙어서 조금 짧게 쓴다
    const [min, max] = verdict === "안 사도 돼요" ? [20, 40] : [25, 40];
    assert.ok(reason.length >= min && reason.length <= max, `${label}: ${reason.length}자 "${reason}"`);
    assert.ok(!/\d|원|후회|만족/.test(reason), `가격·단정 표현 금지: ${label}`);
    count++;
  }
  assert.equal(count, 12);
});

test("문장 예시: 지금 사요 / 기다려요 / 안 사도 돼요", () => {
  const a = (when: string, similar: string, price: string) => ({ when, similar, price }) as Answers;
  assert.equal(judge(a("이번 주", "없어요", "괜찮아요")).reason, "쓸 데가 있고 겹치지 않고 가격도 괜찮아요. 미룰 이유가 없어요");
  assert.equal(judge(a("언젠가", "없어요", "괜찮아요")).reason, "필요해서보다 눈에 밟혀서라면, 며칠 두면 마음이 정리돼요");
  assert.equal(judge(a("언젠가", "비슷한 게 있어요", "괜찮아요")).reason, "급하지 않고 비슷한 것도 있으니, 없어도 아쉽지 않을 거예요");
  assert.equal(judge(a("이번 주", "없어요", "좀 비싸요")).reason, "바로 쓸 거라면, 기다리는 동안 못 쓰는 게 더 아까워요");
});

test("12가지 조합 모두 이유와 결정 키가 있고, 키가 그 조합의 답과 맞는다", () => {
  // 언제 / 비슷한 것 / 가격 → 판정을 결정한 질문
  const KEYS: Record<string, string> = {
    "이번 주/없어요/괜찮아요": "",
    "이번 주/없어요/좀 비싸요": "when,similar",
    "이번 주/비슷한 게 있어요/괜찮아요": "similar",
    "이번 주/비슷한 게 있어요/좀 비싸요": "similar,price",
    "이번 시즌/없어요/괜찮아요": "",
    "이번 시즌/없어요/좀 비싸요": "price",
    "이번 시즌/비슷한 게 있어요/괜찮아요": "similar",
    "이번 시즌/비슷한 게 있어요/좀 비싸요": "similar,price",
    "언젠가/없어요/괜찮아요": "when",
    "언젠가/없어요/좀 비싸요": "when,price",
    "언젠가/비슷한 게 있어요/괜찮아요": "when,similar",
    "언젠가/비슷한 게 있어요/좀 비싸요": "when,similar",
  };
  assert.equal(Object.keys(KEYS).length, 12);
  for (const [combo, expected] of Object.entries(KEYS)) {
    const [when, similar, price] = combo.split("/");
    const { reason, keys } = judge({ when, similar, price } as Answers);
    assert.ok(reason, combo);
    assert.equal(keys.join(","), expected, combo);
  }
});
