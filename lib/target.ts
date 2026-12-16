export const TARGET_STEP = 1000;

// 목표가는 "원래 가격에서 몇 % 내려오면 사요"를 슬라이더로 고른다
export const MIN_PERCENT = 5;
export const MAX_PERCENT = 50;
export const PERCENT_STEP = 5;
export const DEFAULT_PERCENT = 15;

export const clampTarget = (value: number, price: number) =>
  Math.min(price, Math.max(Math.min(TARGET_STEP, price), value));

/** 입력 가격에서 percent% 뺀 값을 1,000원 단위로 반올림(500원 이상 올림). 범위는 목표가와 같다 */
export const discountTarget = (price: number, percent: number) =>
  clampTarget(Math.floor((price * (100 - percent) + 50_000) / 100_000) * TARGET_STEP, price);

/** 기본 목표가 = 15% 내린 값 */
export const defaultTarget = (price: number) => discountTarget(price, DEFAULT_PERCENT);

/** 저장해 둔 목표가에 가장 가까운 슬라이더 위치(5% 단위, 5~50%) */
export const nearestPercent = (target: number, price: number) => {
  const raw = ((price - target) / price) * 100;
  const snapped = Math.round(raw / PERCENT_STEP) * PERCENT_STEP;
  return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, snapped));
};
