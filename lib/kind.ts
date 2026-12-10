// 상품명으로 실루엣 종류를 추측한다. 틀려도 그림만 달라지고 결론에는 영향이 없다
export type Kind = "tee" | "knit" | "cardigan" | "coat" | "pants" | "skirt" | "shoe" | "bag" | "tag";

const WORDS: [Kind, RegExp][] = [
  ["cardigan", /가디건|카디건/g],
  ["coat", /코트|자켓|재킷|점퍼|패딩|야상|블루종|무스탕|아우터/g],
  ["knit", /니트|스웨터|맨투맨|후드|후디/g],
  ["tee", /티셔츠|셔츠|블라우스|나시|탑|반팔티|긴팔티|티(?=$|\s)/g],
  ["pants", /팬츠|바지|슬랙스|데님|쇼츠|조거|레깅스/g],
  ["skirt", /스커트|치마|원피스|드레스/g],
  ["shoe", /스니커즈|운동화|로퍼|부츠|샌들|슬리퍼|슈즈|구두|신발|힐(?=$|\s)/g],
  ["bag", /가방|백팩|숄더백|토트백|크로스백|에코백|파우치|백(?=$|\s)/g],
];

/** 한국어 상품명은 종류가 뒤에 오므로, 가장 뒤에서 끝나는 단어를 따른다 (니트 스커트 → 스커트) */
export function guessKind(name: string): Kind {
  let best: Kind = "tag";
  let bestEnd = 0;
  for (const [kind, pattern] of WORDS) {
    for (const match of name.matchAll(pattern)) {
      const end = match.index + match[0].length;
      if (end > bestEnd) [best, bestEnd] = [kind, end];
    }
  }
  return best;
}
