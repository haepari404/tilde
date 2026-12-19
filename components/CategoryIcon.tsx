import type { Category } from "@/lib/category";

/** 상품 사진 자리에 두는 카테고리 실루엣 (판정 카드 그림과 같은 모양) */
export function CategoryIcon({ category }: { category: Category }) {
  return (
    <svg viewBox={category === "beauty" ? "40 10 34 86" : "12 8 92 88"} aria-hidden className="size-7 fill-current">
      {category === "fashion" && <path d="M38 12L50 19H68L80 12L102 26L92 46L84 42V94H34V42L26 46L16 26L38 12Z" />}
      {category === "living" && (
        <>
          <path d="M24.6 13H82.6L101 49.5H14L24.6 13Z" />
          <rect x="46.5" y="49.5" width="8" height="38.5" />
          <rect x="33" y="88" width="36" height="7" rx="3.5" />
        </>
      )}
      {category === "beauty" && (
        <>
          <rect x="46" y="12" width="22" height="26" rx="5" />
          <rect x="42" y="40" width="30" height="54" rx="8" />
        </>
      )}
    </svg>
  );
}
