// 측정 이벤트에 보내는 값을 만든다. 상품명·URL·자유 입력은 여기를 거치지 않는다
import type { Answers, Mall } from "./types.ts";
import type { Verdict } from "./verdict.ts";

/** 쇼핑몰은 정해진 식별값으로만 보낸다 */
const SHOP: Record<Mall, string> = { 무신사: "musinsa", "29CM": "29cm", 지그재그: "zigzag", 에이블리: "ably", 오늘의집: "ohouse", 기타: "etc" };
export const shopCode = (mall: Mall) => SHOP[mall];

/** 가격은 구간으로만 보낸다 (원) */
export function priceRange(price: number) {
  if (price < 20_000) return "under_20k";
  if (price < 50_000) return "20k_50k";
  if (price < 100_000) return "50k_100k";
  if (price < 200_000) return "100k_200k";
  return "over_200k";
}

/** 질문 답은 화면 문구가 바뀌어도 집계가 깨지지 않게 영문 값으로 보낸다 */
const ANSWER: { [K in keyof Answers]: Record<Answers[K], string> } = {
  when: { "이번 주": "now", "이번 시즌": "season", 언젠가: "someday" },
  similar: { 없어요: "none", "비슷한 게 있어요": "has_similar" },
  price: { 괜찮아요: "ok", "좀 비싸요": "pricey" },
  sale: { "그래도 갖고 싶어요": "want", "세일이라 끌리는 거예요": "lured" },
};
export const answerCode = <K extends keyof Answers>(key: K, answer: Answers[K]) => ANSWER[key][answer];

/** 다시 판단하는 흐름의 이벤트에만 붙는 속성. 첫 판정 흐름의 이벤트에는 붙이지 않는다 */
export const rejudgeProps = (rejudge?: boolean) => (rejudge ? { is_rejudge: true } : {});

const VERDICT_CODE = { "지금 사요": "buy", 기다려요: "wait", "안 사도 돼요": "skip" } as const;
export const verdictCode = (verdict: Verdict) => VERDICT_CODE[verdict];

/** 접속 경로 구분. ?src=ut 로 들어오면 이후 같은 탭에서는 계속 ut, 그 밖에는 general */
export function sourceFrom(search: string, stored: string | null) {
  if (new URLSearchParams(search).get("src") === "ut") return "ut";
  return stored === "ut" ? "ut" : "general";
}

/** 내 기기에서 기록을 끄는 표시. ?me=1 이면 켬, ?me=0 이면 해제, 없으면 저장된 값을 따른다 */
export function recordingOffFrom(search: string, stored: string | null) {
  const me = new URLSearchParams(search).get("me");
  if (me === "1") return true;
  if (me === "0") return false;
  return stored === "1";
}

/** 줄인 사진의 크기 구간 */
export const sizeKbRange = (bytes: number) => (bytes < 300_000 ? "under_300" : bytes <= 1_000_000 ? "300_1000" : "over_1000");

/** 사진을 읽는 데 걸린 시간 구간 */
export const msRange = (ms: number) => (ms < 3_000 ? "under_3s" : ms <= 8_000 ? "3_8s" : "over_8s");
