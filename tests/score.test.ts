import assert from "node:assert/strict";
import test from "node:test";
import { CATEGORIES, type Category } from "../lib/category.ts";
import { savedCard } from "../lib/card.ts";
import { questionsFor } from "../lib/questions.ts";
import { parseSaved } from "../lib/saved.ts";
import { judge, rowsFor } from "../lib/score.ts";
import type { Answers4 } from "../lib/types.ts";

const A = (when: string, have: string, budget: string, soldout: string): Answers4 => ({ when, have, budget, soldout });

const combos = (category: Category) =>
  questionsFor(category).reduce<Record<string, string>[]>((list, q) => list.flatMap((a) => q.options.map((o) => ({ ...a, [q.key]: o.code }))), [{}]) as Answers4[];

test("Figma 기다려도 예시: 입을 날 조각 + 예산 조각", () => {
  const r = judge("fashion", A("2", "2", "3", "1"), "울 블렌드 크롭 가디건");
  assert.deepEqual([r.score, r.verdict, r.keys], [0, "기다려요", ["when", "budget"]]);
  assert.deepEqual(r.chips, ["일정 맞으면 입음", "이번 달은 빡빡함"]);
  assert.equal(r.reason, "일정이 맞으면 잘 입을 것 같고 이번 달 예산은 넉넉하진 않아요.");
});

test("Figma 지금 사도 예시와 안 사도 예시", () => {
  const buy = judge("living", A("1", "2", "2", "1"));
  assert.deepEqual([buy.verdict, buy.chips], ["지금 사요", ["바로 쓸 자리 있음", "품절되면 꼭 찾음"]]);
  assert.equal(buy.reason, "받자마자 바로 쓸 자리가 분명하고 품절되면 아쉬울 만큼 마음에 남은 상태예요.");
  const skip = judge("beauty", A("3", "2", "2", "3"));
  assert.deepEqual([skip.verdict, skip.chips], ["안 사도 돼요", ["자주 쓸지 모름", "품절돼도 괜찮음"]]);
  assert.equal(skip.reason, "자주 손이 갈지 아직 불확실하고 품절돼도 크게 아쉽지 않은 정도예요.");
});

test("모든 조합: 합이 2 이상이고 예산이 빡빡하지 않으면 지금 사도, -2 이하면 안 사도, 그 밖은 기다려도", () => {
  for (const category of CATEGORIES)
    for (const a of combos(category)) {
      const r = judge(category, a);
      const want = r.score >= 2 && a.budget !== "3" ? "지금 사요" : r.score <= -2 ? "안 사도 돼요" : "기다려요";
      assert.equal(r.verdict, want, JSON.stringify([category, a]));
      assert.ok(["when", "have"].includes(r.keys[0]) && ["budget", "soldout"].includes(r.keys[1]));
    }
});

test("펼쳐 보기: 질문 순서대로 내 답과 방향", () => {
  assert.deepEqual(rowsFor("fashion", A("2", "2", "3", "1")).map((r) => [r.topic, r.tone]), [["입을 날", 0], ["겹치는 옷", 0], ["이번 달 예산", -1], ["내일 품절되면", 1]]);
});

test("저장한 결과는 저장한 문장 그대로. 질문 5개(qset 2)로 저장한 것도 보여 주기만 한다", () => {
  const base = { id: "a", name: "니트", price: 59000, mall: "무신사", category: "fashion", decidedAt: 1, verdict: "skip" };
  const [item] = parseSaved(JSON.stringify([{ ...base, qset: 3, answers: A("3", "3", "3", "3"), reason: "저장한 문장", chips: ["가", "나"] }]));
  assert.deepEqual([savedCard(item)!.verdict, savedCard(item)!.reason, savedCard(item)!.rows!.length], ["안 사도 돼요", "저장한 문장", 4]);
  const [old] = parseSaved(JSON.stringify([{ ...base, qset: 2, reason: "예전 문장", answers: { when: "now", have: "none", use: "often", mind: "days", budget: "ok" } }]));
  assert.deepEqual([savedCard(old)!.reason, savedCard(old)!.chips, savedCard(old)!.rows], ["예전 문장", [], undefined]);
});
