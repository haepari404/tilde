// 화면에서 쓰는 카테고리 3묶음. 내부 값(Category)과 이벤트의 category는 그대로 둔다
import type { Category } from "./category.ts";

export type Group = "fashion" | "home" | "beauty";

export const GROUPS: { group: Group; label: string; hint: string }[] = [
  { group: "fashion", label: "패션", hint: "옷, 신발, 가방, 잡화" },
  { group: "home", label: "리빙·가전", hint: "가구, 생활용품, 가전, 전자기기" },
  { group: "beauty", label: "뷰티·소품", hint: "화장품, 향수, 작은 소품" },
];

export const groupOf = (c: Category): Group => (c === "fashion" ? "fashion" : c === "living" || c === "tech" ? "home" : "beauty");
export const groupLabel = (c: Category) => GROUPS.find((g) => g.group === groupOf(c))!.label;

/** 시트에서 묶음을 고르면 쓸 카테고리. 이미 그 묶음이면 그대로 둔다 */
export const categoryFor = (group: Group, current: Category): Category =>
  groupOf(current) === group ? current : ({ fashion: "fashion", home: "living", beauty: "beauty" } as const)[group];
