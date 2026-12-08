# 다시봄 (가칭)

찜 목록 캡처를 올리면 한곳에 모아 비교하고 결정하는 모바일 우선 웹앱. 기획은 [PRD.md](PRD.md).

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
```

API 키가 없으면 개발 모드에서는 **예시 데이터**로 전체 흐름을 확인할 수 있어요.

## 환경 변수

`.env.example`을 `.env.local`로 복사해서 채워요. `.env.local`은 커밋하지 않아요.

| 이름 | 용도 |
|---|---|
| `ANTHROPIC_API_KEY` | 캡처 읽기 (서버에서만 사용, 호출마다 과금) |
| `NEXT_PUBLIC_MIXPANEL_TOKEN` | `result_viewed`, `buy_clicked` 측정 |

## 폴더 구조

```
app/
  page.tsx            홈
  reading/            읽는 중
  confirm/            "이 상품 맞아요?" 확인
  summary/            한 줄 요약
  list/               종류별 가격 순위와 결정
  item/[id]/          상품 상세
  api/extract/        캡처 1장 → 상품 JSON
  globals.css         색상과 글꼴
components/           화면 공용 컴포넌트
lib/
  extract.ts          AI 호출 (서버 전용)
  mock.ts             예시 데이터
  store.tsx, db.ts    브라우저 저장 (IndexedDB)
  products.ts         순위, 요약, 대기 일수
  image.ts            압축과 자르기
  search.ts           쇼핑몰 검색 URL
  analytics.ts        Mixpanel
```

## 배포 전에 확인할 것

- 쇼핑몰 검색 URL(`lib/search.ts`)이 실제 검색 결과를 여는지
- 4개 앱의 실제 캡처로 인식과 잘림 확인
- Vercel 환경 변수 설정
- 요청 제한은 서버 인스턴스마다 따로 세므로, AI 계정에 사용 한도를 걸어두기
