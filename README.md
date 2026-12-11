# 틸다

고민되는 상품 하나를 질문 3개로 "지금 사요 / 기다려요 / 안 사도 돼요" 결론 내는 모바일 우선 웹앱.
기획은 [PRD.md](PRD.md). AI API를 쓰지 않는다.

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # 결론 규칙 18조합
```

## 환경 변수

| 이름 | 용도 |
|---|---|
| `NEXT_PUBLIC_MIXPANEL_TOKEN` | `product_submitted`, `question_answered`, `decision_viewed`, `result_action_clicked`, `saved_list_viewed`, `decision_saved`, `saved_item_action` 측정 (`.env.local`에 입력) |

## 폴더 구조

```
app/page.tsx          홈 (예시 결과, 기다리는 상품)
app/try/              입력 → 질문 3개 → 결론
components/           화면 컴포넌트
lib/verdict.ts        결론 규칙
lib/saved.ts          다시 볼 상품 저장 (localStorage)
lib/visit.ts          홈 방문 기록 (is_return_visit)
lib/search.ts         쇼핑몰 검색 주소
lib/analytics.ts      Mixpanel 이벤트 전송 (공통 속성, 중복 방지)
lib/tracking.ts       이벤트 값 만들기 (쇼핑몰 식별값, 가격 구간, 답 코드, src)
tests/                규칙 테스트
```

## 캡처 업로드 버전

출시 후 개선 기획은 [PRD-next.md](PRD-next.md), 당시 코드는 git 태그 `capture-version`.
