export const MALLS = ["무신사", "29CM", "지그재그", "에이블리"] as const;
export const CATEGORIES = [
  "아우터", "니트", "상의", "하의", "원피스·스커트", "신발", "가방", "액세서리", "기타",
] as const;
export const MAX_FILES = 10;

export type Mall = (typeof MALLS)[number];
export type Category = (typeof CATEGORIES)[number];
export type Decision = "미정" | "살래요" | "기다릴래요" | "안 살래요";
export const CHOICES = ["살래요", "기다릴래요", "안 살래요"] as const;

export type Box = { x: number; y: number; w: number; h: number };

export type ExtractedProduct = {
  name: string;
  brand: string | null;
  price: number | null;
  mall: Mall | null;
  category: Category;
  box: Box | null;
};

export type ExtractResponse = { products: ExtractedProduct[]; mock?: boolean };

export type Product = {
  id: string;
  name: string;
  brand: string | null;
  price: number | null;
  mall: Mall | null;
  category: Category;
  /** 캡처에서 잘라낸 사진. 잘라낼 수 없으면 null */
  image: string | null;
  sourceImage: string;
  useThumbnail: boolean;
  decision: Decision;
  createdAt: number;
  decidedAt: number | null;
};
