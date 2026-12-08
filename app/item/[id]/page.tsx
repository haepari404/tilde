"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { BuyLink } from "@/components/BuyLink";
import { DecisionButtons } from "@/components/DecisionButtons";
import { EditForm } from "@/components/EditForm";
import { RankRow, rowBoxClass } from "@/components/RankRow";
import { BackHeader, BottomBar, Empty, Loading, primaryClass } from "@/components/ui";
import { formatPrice, rankByPrice } from "@/lib/products";
import { useProducts } from "@/lib/store";

export default function Item() {
  const { id } = useParams<{ id: string }>();
  const { products, loaded, decide, updateProduct } = useProducts();
  const [editing, setEditing] = useState(false);

  if (!loaded) return <Loading />;
  const product = products.find((p) => p.id === id);
  if (!product) return <Empty />;

  const ranked = rankByPrice(products.filter((p) => p.category === product.category));
  const priced = ranked.filter((p) => p.price !== null).length;
  const cropped = !product.useThumbnail && product.image;

  return (
    <>
      <BackHeader title="상품 상세" />
      <div className="space-y-5 px-5 pb-4">
        {/* eslint-disable @next/next/no-img-element -- 브라우저에 저장한 data URL */}
        <div className="flex items-center justify-center gap-3">
          <figure className="w-36 text-center">
            <img src={product.sourceImage} alt="원본 캡처" className="h-48 w-full rounded-2xl border-4 border-ink bg-soft object-contain" />
            <figcaption className="mt-1 text-xs text-sub">원본 캡처</figcaption>
          </figure>
          {cropped && (
            <>
              <span aria-hidden className="font-bold text-brand">→</span>
              <figure className="w-36 text-center">
                <img src={product.image!} alt={product.name} className="h-48 w-full rounded-2xl bg-soft object-cover" />
                <figcaption className="mt-1 text-xs font-bold text-brand">상품 사진</figcaption>
              </figure>
            </>
          )}
        </div>

        {editing ? (
          <EditForm
            product={product}
            onSave={(patch) => {
              updateProduct(product.id, patch);
              setEditing(false);
            }}
          />
        ) : (
          <div>
            <p className="text-xs text-sub">{product.brand ?? "브랜드 미확인"}</p>
            <h2 className="text-lg font-extrabold">{product.name}</h2>
            <p className="text-lg font-extrabold">{formatPrice(product.price)}</p>
            <p className="text-sm text-sub">{product.mall ?? "쇼핑몰 미확인"}</p>
            <button type="button" className="py-2 text-sm text-sub underline" onClick={() => setEditing(true)}>
              정보 수정
            </button>
          </div>
        )}

        <section>
          <h3 className="mb-2 text-sm font-bold">같은 종류 가격 순위</h3>
          <ol className="space-y-2">
            {ranked.map((p, i) => (
              <li key={p.id} className={rowBoxClass(p.id === product.id)}>
                <RankRow product={p} rank={i + 1} highlight={p.id === product.id} cheapest={i === 0 && priced >= 2} />
              </li>
            ))}
          </ol>
        </section>

        <DecisionButtons value={product.decision} onChange={(d) => decide(product.id, d)} />
      </div>
      {product.decision === "살래요" && (
        <BottomBar>
          <BuyLink product={product} className={primaryClass} />
          {product.mall && (
            <p className="mt-2 text-center text-xs text-sub">{product.mall} 검색 결과로 이동해요</p>
          )}
        </BottomBar>
      )}
    </>
  );
}
