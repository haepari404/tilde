import { trackBuyClicked } from "@/lib/analytics";
import { searchUrl } from "@/lib/search";
import type { Product } from "@/lib/types";

export function BuyLink({ product, className }: { product: Product; className?: string }) {
  const url = searchUrl(product);
  if (!url) return <p className="text-center text-sm text-sub">쇼핑몰을 선택하면 구매하러 갈 수 있어요</p>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackBuyClicked(product)}
      className={className ?? "inline-block py-2 text-sm font-bold text-brand underline"}
    >
      구매하러 가기
    </a>
  );
}
