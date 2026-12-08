import type { Mall, Product } from "./types";

const SEARCH_URLS: Record<Mall, string> = {
  무신사: "https://www.musinsa.com/search/goods?keyword=",
  "29CM": "https://www.29cm.co.kr/store/search?keyword=",
  지그재그: "https://zigzag.kr/search?keyword=",
  에이블리: "https://m.a-bly.com/search?keyword=",
};

export const searchUrl = (product: Product) =>
  product.mall === null
    ? null
    : SEARCH_URLS[product.mall] +
      encodeURIComponent([product.brand, product.name].filter(Boolean).join(" "));
