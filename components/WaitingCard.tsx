"use client";

import { useState } from "react";
import { daysSince, formatPrice, waitingProducts } from "@/lib/products";
import { useProducts } from "@/lib/store";
import type { Decision } from "@/lib/types";
import { BuyLink } from "./BuyLink";
import { DecisionButtons } from "./DecisionButtons";
import { ProductImage } from "./ProductImage";

export function WaitingCard() {
  const { products, decide } = useProducts();
  // 살래요를 고른 카드는 구매 링크를 누를 수 있게 잠시 남겨둔다
  const [bought, setBought] = useState<{ id: string; days: number } | null>(null);
  const waiting = waitingProducts(products);
  const product = bought ? products.find((p) => p.id === bought.id) : waiting[0];
  if (!product) return null;
  const days = bought ? bought.days : daysSince(product.decidedAt!);

  function choose(next: Decision) {
    setBought(next === "살래요" ? { id: product!.id, days } : null);
    decide(product!.id, next);
  }

  return (
    <section className="mx-5 rounded-2xl border border-line p-3">
      <h2 className="mb-2 text-sm font-bold text-brand">{days}일 전에 기다리기로 한 상품</h2>
      <div className="mb-3 flex gap-3">
        <ProductImage product={product} className="h-20 w-16 shrink-0" />
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-bold">{product.name}</p>
          <p className="text-xs text-sub">{product.mall ?? "쇼핑몰 미확인"}</p>
          <p className="text-sm font-extrabold">{formatPrice(product.price)}</p>
        </div>
      </div>
      <DecisionButtons value={product.decision} onChange={choose} />
      {bought && (
        <div className="flex items-center justify-between pt-1">
          <BuyLink product={product} />
          {waiting.length > 0 && (
            <button type="button" className="py-2 text-sm text-sub underline" onClick={() => setBought(null)}>
              다음 상품 보기
            </button>
          )}
        </div>
      )}
    </section>
  );
}
