import { test } from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES } from "../lib/category.ts";
import { questionsFor } from "../lib/questions.ts";

const title = (c: (typeof CATEGORIES)[number], i: number, name?: string) => questionsFor(c, name)[i].title.replace("\n", " ");

test("질문 4개, 선택지는 1·2·3이고 문장·이유 조각·칩이 모두 있다", () => {
  for (const c of CATEGORIES) {
    const qs = questionsFor(c);
    assert.deepEqual(qs.map((q) => q.key), ["when", "have", "budget", "soldout"]);
    for (const q of qs) {
      assert.deepEqual(q.options.map((o) => o.code), ["1", "2", "3"]);
      for (const o of q.options) assert.ok(o.label && o.chip && o.and.endsWith("고") && o.but.endsWith("지만") && o.end.endsWith("요."), o.label);
    }
  }
});

test("1·2번은 카테고리마다 다르고 3·4번은 공통", () => {
  assert.deepEqual(CATEGORIES.map((c) => questionsFor(c)[0].topic), ["입을 날", "둘 자리", "쓸 루틴"]);
  assert.deepEqual(CATEGORIES.map((c) => questionsFor(c)[1].topic), ["겹치는 옷", "겹치는 물건", "겹치는 제품"]);
  assert.deepEqual(CATEGORIES.map((c) => title(c, 0)), [
    "이 옷, 이번 주에 바로 꺼내 입을 날이 있나요?",
    "이거 들이면, 당장 어디에 둘지 자리가 보이나요?",
    "지금 파우치나 데일리 루틴에 바로 들어갈까요?",
  ]);
  assert.deepEqual(CATEGORIES.map((c) => title(c, 1)), [
    "옷장에 비슷한 핏이나 색의 옷이 있나요?",
    "지금 가진 것 중에 비슷한 역할을 하는 게 있나요?",
    "지금 쓰는 것 중에 다 써 가거나 겹치는 게 있나요?",
  ]);
  for (const c of CATEGORIES) assert.deepEqual(questionsFor(c).slice(2), questionsFor("fashion").slice(2));
});

test("신발·가방은 동사와 물건 이름이 바뀐다", () => {
  assert.equal(title("fashion", 0, "나이키 운동화"), "이 신발, 이번 주에 바로 꺼내 신을 날이 있나요?");
  assert.equal(title("fashion", 1, "레더 토트백"), "가진 것 중에 비슷한 핏이나 색의 가방이 있나요?");
});

test("금지어가 없다", () => {
  for (const c of CATEGORIES)
    for (const name of ["", "운동화", "토트백"])
      for (const q of questionsFor(c, name)) {
        const text = [q.topic, q.title, q.why, ...q.options.flatMap((o) => [o.label, o.and, o.end, o.but, o.chip])].join(" ");
        assert.doesNotMatch(text, /손해|짐|아까|비싸|불편|넘었|큰 금액|undefined/);
      }
});
