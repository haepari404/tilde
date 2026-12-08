import { CATEGORIES, type Category, type Mall, type Product } from "./types";

export const formatPrice = (price: number | null) =>
  price === null ? "가격 미확인" : `${price.toLocaleString("ko-KR")}원`;

/** 낮은 가격순, 가격이 없는 상품은 맨 뒤 */
export const rankByPrice = (items: Product[]) =>
  [...items].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));

export const groupByCategory = (items: Product[]) =>
  CATEGORIES.map((category) => ({
    category,
    items: rankByPrice(items.filter((p) => p.category === category)),
  }))
    .filter((group) => group.items.length > 0)
    .sort((a, b) => b.items.length - a.items.length);

/** 받침에 따라 이/가 선택 */
const subjectParticle = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0 ? "이" : "가";
};

export const summaryLine = (items: Product[]) => {
  const top = groupByCategory(items)[0];
  if (!top) return "아직 모은 상품이 없어요";
  return `${items.length}개 중 ${top.category}${subjectParticle(top.category)} ${top.items.length}개예요`;
};

const normalize = (value: string | null) => (value ?? "").replace(/\s+/g, "").toLowerCase();

/** 쇼핑몰·브랜드·상품명이 같으면 같은 상품 */
export const productKey = (p: { mall: Mall | null; brand: string | null; name: string }) =>
  [p.mall ?? "", normalize(p.brand), normalize(p.name)].join("|");

const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);

export const daysSince = (time: number, now = Date.now()) =>
  Math.round((startOfDay(now) - startOfDay(time)) / 86_400_000);

/** 결정 다음 날부터, 오래 기다린 상품부터 */
export const waitingProducts = (items: Product[]) =>
  items
    .filter((p) => p.decision === "기다릴래요" && p.decidedAt !== null && daysSince(p.decidedAt) >= 1)
    .sort((a, b) => a.decidedAt! - b.decidedAt!);

export const isCategory = (value: string): value is Category =>
  (CATEGORIES as readonly string[]).includes(value);
