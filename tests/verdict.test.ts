import assert from "node:assert/strict";
import { test } from "node:test";
import { QUESTIONS, type Answers } from "../lib/types.ts";
import { judge } from "../lib/verdict.ts";

// 행: 언제 / 비슷한 것, 열: 괜찮아요, 세일 기다리는 중, 좀 비싸요  (B=지금 사요, W=기다려요, N=안 사도 돼요)
const TABLE: Record<string, string> = {
  "이번 주/없어요": "BWW",
  "이번 주/비슷한 게 있어요": "WWW",
  "이번 시즌/없어요": "BWW",
  "이번 시즌/비슷한 게 있어요": "WWW",
  "언젠가/없어요": "WWW",
  "언젠가/비슷한 게 있어요": "NNN",
};
const CODE = { "지금 사요": "B", 기다려요: "W", "안 사도 돼요": "N" };

test("18가지 답 조합의 결론", () => {
  const [when, similar, price] = QUESTIONS;
  for (const w of when.options) {
    for (const s of similar.options) {
      const got = price.options
        .map((p) => CODE[judge({ when: w, similar: s, price: p } as Answers, 59000).verdict])
        .join("");
      assert.equal(got, TABLE[`${w}/${s}`], `${w}/${s}`);
    }
  }
});

test("이유 문구의 목표가는 넘겨준 현재 목표가를 따른다", () => {
  const a = (when: string, similar: string, price: string) => ({ when, similar, price }) as Answers;
  assert.equal(judge(a("이번 시즌", "없어요", "세일 기다리는 중"), 128000, 90000).reason, "90,000원까지 내려오면 사요");
  assert.equal(judge(a("이번 시즌", "없어요", "좀 비싸요"), 128000, 115000).reason, "128,000원이 마음에 걸려요. 115,000원까지 지켜봐요");
  assert.equal(judge(a("이번 시즌", "없어요", "세일 기다리는 중"), 128000).reason, "108,000원까지 내려오면 사요");
});

test("이유 문구에 입력한 가격과 목표가가 들어간다", () => {
  const a = (when: string, similar: string, price: string) => ({ when, similar, price }) as Answers;
  assert.equal(judge(a("이번 주", "없어요", "괜찮아요"), 59000).reason, "이번 주에 쓸 데가 있고 겹치는 것도 없어서, 59,000원이 아깝지 않아요");
  assert.equal(judge(a("이번 시즌", "없어요", "괜찮아요"), 59000).reason, "이번 시즌에 쓸 데가 있고 겹치는 것도 없어서, 59,000원이 아깝지 않아요");
  assert.equal(judge(a("이번 시즌", "없어요", "세일 기다리는 중"), 59000).reason, "50,000원까지 내려오면 사요");
  assert.equal(judge(a("언젠가", "비슷한 게 있어요", "괜찮아요"), 59000).reason, "눈에 밟히는 마음은 잠깐일 수 있어요. 비슷한 게 이미 있으니 59,000원은 아껴도 돼요");
  assert.equal(judge(a("언젠가", "없어요", "좀 비싸요"), 59000).reason, "자꾸 눈에 밟히는 중이에요. 50,000원까지 내려오면 사요");
  assert.equal(judge(a("언젠가", "없어요", "괜찮아요"), 59000).reason, "계속 눈에 밟히면 진짜 갖고 싶은 거예요. 50,000원까지 내려오면 사요");
});
