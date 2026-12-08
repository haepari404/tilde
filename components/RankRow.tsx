import Link from "next/link";
import { formatPrice } from "@/lib/products";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";

type Props = {
  product: Product;
  rank: number;
  highlight: boolean;
  cheapest: boolean;
};

export function RankRow({ product, rank, highlight, cheapest }: Props) {
  return (
    <Link href={`/item/${product.id}`} className="flex items-center gap-3">
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
          highlight ? "bg-brand text-white" : "bg-line text-sub"
        }`}
      >
        {rank}
      </span>
      <ProductImage product={product} className="h-20 w-16 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm font-bold">{product.name}</span>
        <span className="block truncate text-xs text-sub">
          {[product.brand, product.mall ?? "쇼핑몰 미확인"].filter(Boolean).join(" · ")}
        </span>
      </span>
      <span className="shrink-0 text-right">
        {cheapest && (
          <span className="mb-1 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
            가장 저렴
          </span>
        )}
        <span className={`block text-sm font-extrabold ${highlight ? "text-brand" : ""}`}>
          {formatPrice(product.price)}
        </span>
      </span>
    </Link>
  );
}

export const rowBoxClass = (highlight: boolean) =>
  `rounded-2xl border p-3 ${highlight ? "border-brand bg-blush/50" : "border-transparent bg-soft"}`;
