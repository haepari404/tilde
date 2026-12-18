import assert from "node:assert/strict";
import { test } from "node:test";
import { answerCode, priceRange, recordingOffFrom, shopCode, sourceFrom, verdictCode, msRange, sizeKbRange } from "../lib/tracking.ts";

test("쇼핑몰은 정해진 식별값, 가격은 구간으로만", () => {
  assert.deepEqual((["무신사", "29CM", "지그재그", "에이블리", "오늘의집", "기타"] as const).map(shopCode), ["musinsa", "29cm", "zigzag", "ably", "ohouse", "etc"]);
  assert.deepEqual([19_999, 20_000, 49_999, 50_000, 99_999, 100_000, 199_999, 200_000].map(priceRange), [
    "under_20k", "20k_50k", "20k_50k", "50k_100k", "50k_100k", "100k_200k", "100k_200k", "over_200k",
  ]);
});

test("질문 답과 결론은 영문 값으로", () => {
  assert.equal(answerCode("when", "언젠가"), "someday");
  assert.equal(answerCode("similar", "비슷한 게 있어요"), "has_similar");
  assert.deepEqual([answerCode("price", "괜찮아요"), answerCode("price", "좀 비싸요")], ["ok", "pricey"]);
  assert.deepEqual([answerCode("sale", "그래도 갖고 싶어요"), answerCode("sale", "세일이라 끌리는 거예요")], ["want", "lured"]);
  assert.deepEqual((["지금 사요", "기다려요", "안 사도 돼요"] as const).map(verdictCode), ["buy", "wait", "skip"]);
});

test("src: ?src=ut 이후에는 같은 탭에서 계속 ut", () => {
  assert.equal(sourceFrom("", null), "general");
  assert.equal(sourceFrom("?src=ut", null), "ut");
  assert.equal(sourceFrom("", "ut"), "ut"); // 앱 안에서 이동하거나 새로고침해서 주소에 src가 없어도
  assert.equal(sourceFrom("?src=other", null), "general");
  assert.equal(sourceFrom("?step=2", "general"), "general");
});

test("기록 끄기: ?me=1 켬, ?me=0 해제, 없으면 저장된 값", () => {
  assert.equal(recordingOffFrom("?me=1", null), true);
  assert.equal(recordingOffFrom("?me=0", "1"), false);
  assert.equal(recordingOffFrom("", "1"), true);
  assert.equal(recordingOffFrom("?step=2", null), false);
  assert.equal(recordingOffFrom("?me=x", null), false);
});

test("사진 크기와 읽기 시간은 구간으로만", () => {
  assert.deepEqual([0, 299_999, 300_000, 1_000_000, 1_000_001].map(sizeKbRange), ["under_300", "under_300", "300_1000", "300_1000", "over_1000"]);
  assert.deepEqual([0, 2_999, 3_000, 8_000, 8_001].map(msRange), ["under_3s", "under_3s", "3_8s", "3_8s", "over_8s"]);
});
