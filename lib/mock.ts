import type { ExtractedProduct } from "./types";

type Seed = Omit<ExtractedProduct, "box">;

const POOL: Seed[] = [
  { name: "울 블렌드 크롭 가디건", brand: "예시브랜드 A", price: 59000, mall: "무신사", category: "니트" },
  { name: "미니 레더 숄더백", brand: "예시브랜드 B", price: 112000, mall: "29CM", category: "가방" },
  { name: "케이블 라운드 니트", brand: "예시브랜드 C", price: 42900, mall: "지그재그", category: "니트" },
  { name: "싱글 롱 코트", brand: "예시브랜드 D", price: 198000, mall: "무신사", category: "아우터" },
  { name: "골지 하프넥 니트", brand: "예시브랜드 E", price: 29800, mall: "에이블리", category: "니트" },
  { name: "레더 로우 스니커즈", brand: "예시브랜드 F", price: 89000, mall: "29CM", category: "신발" },
  { name: "와이드 데님 팬츠", brand: "예시브랜드 G", price: 49000, mall: "지그재그", category: "하의" },
  { name: "램스울 브이넥 니트", brand: "예시브랜드 H", price: null, mall: "29CM", category: "니트" },
];

/** API 키 없이 화면 흐름을 확인하기 위한 예시 데이터 */
export function mockProducts(index: number): ExtractedProduct[] {
  return Array.from({ length: 4 }, (_, i) => ({
    ...POOL[(index * 4 + i) % POOL.length],
    box: { x: (i % 2) * 0.5 + 0.02, y: Math.floor(i / 2) * 0.4 + 0.12, w: 0.46, h: 0.28 },
  }));
}
