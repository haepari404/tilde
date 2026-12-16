import assert from "node:assert/strict";
import test from "node:test";
import { CATEGORIES, type Category } from "../lib/category.ts";
import { chipsFor, highlightKeys } from "../lib/chips.ts";
import { questionsFor } from "../lib/questions.ts";
import { judge2, perspectiveScores, valueScoreOf } from "../lib/score.ts";
import type { AnswersV2 } from "../lib/types.ts";

const A = (when: string, have: string, use: string, mind: string, budget: string): AnswersV2 => ({ when, have, use, mind, budget });

test("값어치: 한 번 쓸 때 값으로 +2 / +1 / 0 / −1 (경계 포함)", () => {
  assert.deepEqual([1000, 1001, 5000, 5001, 20000, 20001].map((per) => valueScoreOf(per * 10, 10)), [2, 1, 1, 0, 0, -1]);
});

test("예시 1: 무선 이어폰 → 4점, 지금 사요", () => {
  const r = judge2("tech", 79000, A("none", "broken", "often", "days", "ok"));
  assert.deepEqual([r.score, r.verdict, r.valueScore, r.topKey, r.keys], [4, "지금 사요", 2, "use", ["when", "use"]]);
  assert.equal(r.reason, "쓸 날은 아직 없어도, 매일 쓸 물건이라 값은 충분히 해요");
});

test("예시 2: 니트 → 1점, 기다려요", () => {
  const r = judge2("fashion", 89000, A("month", "has", "often", "weeks", "tight"));
  assert.deepEqual([r.score, r.verdict, r.topKey], [1, "기다려요", "have"]);
  assert.equal(r.reason, "자주 입을 물건이어도, 가진 걸 먼저 써 보면 정말 필요한지 알 수 있어요");
});

test("예시 3: 전기 그릴 → −1점, 안 사도 돼요 (−2가 둘이면 질문 순서가 앞인 것)", () => {
  const r = judge2("living", 69000, A("now", "nospot", "rarely", "today", "over"));
  assert.deepEqual([r.score, r.verdict, r.topKey, r.keys], [-1, "안 사도 돼요", "have", ["when", "have"]]);
  assert.equal(r.reason, "이번 주에 쓸 거여도, 둘 곳을 먼저 마련하면 더 반갑게 들일 수 있어요");
});

test("예외 a: 점수 3 이상이어도 예산을 넘었으면 기다려요 (예산 문장)", () => {
  const r = judge2("tech", 79000, A("now", "broken", "often", "days", "over"));
  assert.ok(r.score >= 3);
  assert.deepEqual([r.verdict, r.topKey, r.keys], ["기다려요", "budget", ["when", "budget"]]);
  assert.equal(r.reason, "이번 주에 쓸 거여도, 다음 달 예산으로 만나도 늦지 않아요");
});

test("예외 b: 오늘 처음 봤고 쓸 날이 이번 주가 아니면 기다려요, 이번 주면 그대로 지금 사요", () => {
  const b = judge2("tech", 79000, A("month", "broken", "often", "today", "ok"));
  assert.ok(b.score >= 3);
  assert.deepEqual([b.verdict, b.topKey], ["기다려요", "mind"]);
  assert.equal(b.reason, "매일 쓸 물건이어도, 오늘 처음 본 거라면 하루만 두고 봐요");
  const now = judge2("tech", 79000, A("now", "broken", "often", "today", "ok"));
  assert.ok(now.score >= 3);
  assert.equal(now.verdict, "지금 사요");
});

test("두 예외(예산 넘음 + 오늘 처음, 이번 주 아님)는 점수 3 이상에서 같이 걸릴 수 없다 (그래서 a가 우선인 규칙은 실제로 부딪히지 않는다)", () => {
  for (const category of CATEGORIES)
    for (const a of combos(category)) {
      if (a.budget !== "over" || a.mind !== "today" || a.when === "now") continue;
      assert.ok(judge2(category, 1000, a).score < 3, JSON.stringify([category, a]));
    }
});

test("예외는 지금 사요만 막는다: 안 사도 돼요·기다려요는 그대로", () => {
  assert.equal(judge2("living", 69000, A("now", "nospot", "rarely", "today", "over")).verdict, "안 사도 돼요");
});

test("홈 예시 카드: 2점, 기다려요, 지정한 문장, 강조는 언제·예산", () => {
  const r = judge2("fashion", 59000, A("month", "none", "sometimes", "today", "tight"), "울 블렌드 크롭 가디건");
  assert.deepEqual([r.score, r.verdict], [2, "기다려요"]);
  assert.equal(r.reason, "한 달 안에 입을 거여도, 다음 달 예산으로 다시 물어봐요");
  assert.deepEqual(highlightKeys(r.keys), [true, false, false, false, true]);
  assert.deepEqual(chipsFor("fashion", A("month", "none", "sometimes", "today", "tight")), ["한 달 안에 입을 거예요", "없어요", "가끔 입을 것 같아요", "오늘 처음 봤어요", "예산이 넉넉하진 않아요"]);
});

test("칩 문구", () => {
  assert.deepEqual(chipsFor("beauty", A("now", "stocked", "often", "weeks", "over")), ["이번 주에 바를 거예요", "비슷한 걸 또 사 두었어요", "매일 바를 것 같아요", "몇 주째 고민 중이에요", "이번 달 예산은 다 썼어요"]);
  assert.deepEqual(chipsFor("etc", A("none", "replace", "rarely", "days", "ok")), ["쓸 날은 안 정했어요", "있는데 바꾸고 싶어요", "특별한 날에만 쓸 것 같아요", "며칠째 고민 중이에요", "예산 여유 있어요"]);
});

test("마음: 몇 주 넘었는데 쓸 날이 없으면 −1, 아니면 +1", () => {
  assert.equal(perspectiveScores("fashion", 89000, A("none", "none", "often", "weeks", "ok")).mind, -1);
  assert.equal(perspectiveScores("fashion", 89000, A("month", "none", "often", "weeks", "ok")).mind, 1);
  assert.equal(perspectiveScores("fashion", 89000, A("none", "none", "often", "days", "ok")).mind, 1);
  assert.equal(perspectiveScores("fashion", 89000, A("none", "none", "often", "today", "ok")).mind, 0);
});

// 카테고리별 모든 조합(3×3×3×3×3 = 243)
function* combos(category: Category) {
  const [w, h, u, m, b] = questionsFor(category);
  for (const a of w.options) for (const c of h.options) for (const d of u.options) for (const e of m.options) for (const f of b.options) yield A(a.code, c.code, d.code, e.code, f.code);
}

test("5개 카테고리 × 243조합 모두 에러 없이 문장을 만들고, 숫자·원이 없다", () => {
  let n = 0;
  for (const category of CATEGORIES)
    for (const price of [9_000, 89_000, 1_500_000])
      for (const a of combos(category)) {
        const r = judge2(category, price, a);
        n++;
        assert.ok(r.reason && r.reason !== "undefined" && !r.reason.includes("undefined"), JSON.stringify([category, a]));
        assert.ok(!/\d|원/.test(r.reason), r.reason);
        assert.ok(r.reason.length <= 80, `${r.reason.length}자: ${r.reason}`);
        assert.ok(r.keys.length >= 1 && r.keys.length <= 2 && r.keys.includes(r.topKey) || r.keys.length === 0);
        assert.ok(["지금 사요", "기다려요", "안 사도 돼요"].includes(r.verdict));
        assert.ok(r.valueScore >= -1 && r.valueScore <= 2);
        assert.equal(r.verdict === "지금 사요", r.score >= 3 && !(a.budget === "over") && !(a.mind === "today" && a.when !== "now"));
        assert.ok(chipsFor(category, a).every((c) => c && !c.includes("undefined")));
      }
  assert.equal(n, 5 * 3 * 243);
});

test("89,000원 패션 243조합의 판정 분포", () => {
  const count = { "지금 사요": 0, 기다려요: 0, "안 사도 돼요": 0 };
  for (const a of combos("fashion")) count[judge2("fashion", 89000, a).verdict]++;
  const pct = (n: number) => `${((n / 243) * 100).toFixed(1)}%`;
  console.log(`분포(89,000원 패션 243조합): 지금 사요 ${count["지금 사요"]} (${pct(count["지금 사요"])}) / 기다려요 ${count["기다려요"]} (${pct(count["기다려요"])}) / 안 사도 돼요 ${count["안 사도 돼요"]} (${pct(count["안 사도 돼요"])})`);
  assert.equal(count["지금 사요"] + count["기다려요"] + count["안 사도 돼요"], 243);
  assert.ok(count["지금 사요"] > 0 && count["기다려요"] > 0 && count["안 사도 돼요"] > 0);
});

test("모든 카테고리 × 모든 조합: 질문·보기·칩·이유 문장에 부정적인 말이 없다", () => {
  const BAD = /손해|짐|아까|비싸|불편|넘었|큰 금액/;
  const names = ["니트", "운동화", "토트백", "립", "이어폰", "의자", "문구"];
  for (const category of CATEGORIES)
    for (const name of names)
      for (const q of questionsFor(category, name)) {
        for (const text of [q.title, q.why, ...q.options.map((o) => o.label)]) assert.ok(!BAD.test(text), `${category} 질문: ${text}`);
      }
  for (const category of CATEGORIES)
    for (const name of names)
      for (const price of [9_000, 89_000, 1_500_000])
        for (const a of combos(category)) {
          const r = judge2(category, price, a, name);
          assert.ok(!BAD.test(r.reason), `${category} ${name}: ${r.reason}`);
          for (const c of chipsFor(category, a, name)) assert.ok(!BAD.test(c), c);
        }
});
