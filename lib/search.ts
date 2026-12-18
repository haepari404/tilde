import type { Mall } from "./types";

const SEARCH_URLS: Record<Mall, string> = {
  무신사: "https://www.musinsa.com/search/goods?keyword=",
  "29CM": "https://www.29cm.co.kr/store/search?keyword=",
  지그재그: "https://zigzag.kr/search?keyword=",
  에이블리: "https://m.a-bly.com/search?keyword=",
  오늘의집: "https://ohou.se/search/index?query=",
  기타: "https://search.shopping.naver.com/search/all?query=",
};

export const searchUrl = (mall: Mall, name: string) => SEARCH_URLS[mall] + encodeURIComponent(name);

/** "{쇼핑몰}에서 보기" 버튼에 쓰는 이름. 기타는 네이버 쇼핑으로 간다 */
export const mallLabel = (mall: Mall) => (mall === "기타" ? "네이버 쇼핑" : mall);
