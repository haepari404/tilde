export const TARGET_STEP = 1000;

export const clampTarget = (value: number, price: number) =>
  Math.min(price, Math.max(Math.min(TARGET_STEP, price), value));

/** 입력 가격의 85%를 1,000원 단위로 내림 */
export const defaultTarget = (price: number) =>
  clampTarget(Math.floor((price * 85) / 100 / TARGET_STEP) * TARGET_STEP, price);
