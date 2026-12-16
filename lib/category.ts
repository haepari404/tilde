// 상품명으로 카테고리를 추측한다. 나중에 API 분류로 바꿀 수 있게, 판별은 이 파일의 guessCategory 하나에만 둔다
export type Category = "fashion" | "beauty" | "tech" | "living" | "etc";

export const CATEGORIES: readonly Category[] = ["fashion", "beauty", "tech", "living", "etc"];

export const CATEGORY_LABEL: Record<Category, string> = {
  fashion: "패션",
  beauty: "뷰티",
  tech: "전자기기",
  living: "리빙",
  etc: "기타",
};

/** 카테고리에 맞는 동사 어간 (패션 입을 / 뷰티 바를 / 그 밖 쓸). 질문·칩 문구에 쓴다 */
export const verbFor = (category: Category, name = ""): string => {
  if (category === "fashion") {
    // 신발·가방은 상품명 맨 뒤쪽 단어를 따른다 (니트 가방 → 들)
    let verb = "입을";
    let end = 0;
    for (const [re, v] of [[SHOES, "신을"], [BAGS, "들"]] as const)
      for (const m of name.matchAll(re)) if (m.index + m[0].length > end) [verb, end] = [v, m.index + m[0].length];
    return verb;
  }
  return { beauty: "바를", tech: "쓸", living: "쓸", etc: "쓸" }[category];
};
const SHOES = /스니커즈|운동화|로퍼|부츠|샌들|슬리퍼|슈즈|구두|신발|힐(?=$|\s)/g;
const BAGS = /가방|백팩|숄더백|토트백|크로스백|에코백|파우치|백(?=$|\s)/g;

export const isCategory = (v: unknown): v is Category => (CATEGORIES as readonly unknown[]).includes(v);

const WORDS: [Category, RegExp][] = [
  [
    "fashion",
    new RegExp(
      [
        // 옷 (lib/kind.ts의 단어)
        "가디건|카디건|코트|자켓|재킷|점퍼|패딩|야상|블루종|무스탕|아우터|니트|스웨터|맨투맨|후드|후디",
        "티셔츠|셔츠|블라우스|나시|탑|반팔티|긴팔티|티(?=$|\\s)|팬츠|바지|슬랙스|데님|쇼츠|조거|레깅스|스커트|치마|원피스|드레스",
        // 신발·가방
        "스니커즈|운동화|로퍼|부츠|샌들|슬리퍼|슈즈|구두|신발|힐(?=$|\\s)",
        "가방|백팩|숄더백|토트백|크로스백|에코백|파우치|백(?=$|\\s)",
        // 액세서리
        "모자|비니|캡(?=$|\\s)|목걸이|반지|귀걸이|팔찌|벨트|머플러|목도리|스카프|양말|장갑",
      ].join("|"),
      "g",
    ),
  ],
  [
    "beauty",
    /크림|토너|세럼|에센스|앰플|선크림|선케어|로션|스킨|클렌징|클렌저|폼클렌징|마스크팩|시트마스크|파운데이션|쿠션|립스틱|립밤|립글로스|립틴트|립(?=$|\s)|틴트|아이섀도|섀도우|마스카라|향수|샴푸|린스|트리트먼트|바디워시|바디로션|핸드크림/g,
  ],
  [
    "tech",
    /이어폰|헤드폰|에어팟|버즈|태블릿|아이패드|갤럭시탭|노트북|맥북|키보드|마우스|모니터|스피커|충전기|보조배터리|카메라|스마트워치|애플워치|스마트폰|아이폰|갤럭시|공유기|웹캠|SSD|이어버드/gi,
  ],
  [
    "living",
    /의자|책상|소파|침대|매트리스|조명|램프|러그|커튼|그릇|머그|컵(?=$|\s)|냄비|프라이팬|그릴|선반|수납|수납장|행거|서랍|화분|디퓨저|캔들|이불|베개|쿠션커버|식탁|거울|청소기|가습기|토스터|전기포트/g,
  ],
];

/** 한국어 상품명은 종류가 뒤에 오므로, 가장 뒤에서 끝나는 단어를 따른다 (니트 스커트 → 스커트). 못 찾으면 etc */
export function guessCategory(name: string): Category {
  let best: Category = "etc";
  let bestEnd = 0;
  for (const [category, pattern] of WORDS) {
    for (const match of name.matchAll(pattern)) {
      const end = match.index + match[0].length;
      if (end > bestEnd) [best, bestEnd] = [category, end];
    }
  }
  return best;
}

/** "패션으로" / "뷰티로": 받침이 있으면(ㄹ 제외) 으로, 없으면 로 */
export function withRo(category: Category) {
  const label = CATEGORY_LABEL[category];
  const code = label.charCodeAt(label.length - 1) - 0xac00;
  return label + (code % 28 !== 0 && code % 28 !== 8 ? "으로" : "로");
}
