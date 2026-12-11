export const TARGET_STEP = 1000;

export const clampTarget = (value: number, price: number) =>
  Math.min(price, Math.max(Math.min(TARGET_STEP, price), value));

/** 입력 가격에서 percent% 뺀 값을 1,000원 단위로 반올림(500원 이상 올림). 범위는 목표가와 같다 */
export const discountTarget = (price: number, percent: number) =>
  clampTarget(Math.floor((price * (100 - percent) + 50_000) / 100_000) * TARGET_STEP, price);

/** 입력 가격의 85%를 1,000원 단위로 내림 */
export const defaultTarget = (price: number) =>
  clampTarget(Math.floor((price * 85) / 100 / TARGET_STEP) * TARGET_STEP, price);
