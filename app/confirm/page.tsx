"use client";

import Link from "next/link";
import { useState } from "react";
import { EditForm } from "@/components/EditForm";
import { ProductImage } from "@/components/ProductImage";
import { BackHeader, BottomBar, Empty, Loading, primaryClass, secondaryClass } from "@/components/ui";
import { formatPrice } from "@/lib/products";
import { useProducts } from "@/lib/store";
import { getBatch } from "@/lib/upload-queue";

export default function Confirm() {
  const { products, loaded, updateProduct } = useProducts();
  const [editing, setEditing] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string[]>([]);

  if (!loaded) return <Loading />;
  // 방금 읽은 상품만. 새로고침했다면 전체를 보여준다
  const batch = getBatch();
  const items = batch ? products.filter((p) => batch.ids.includes(p.id)) : products;
  if (items.length === 0) return <Empty />;

  return (
    <>
      <BackHeader title={`상품 ${items.length}개를 읽었어요`} />
      {batch?.mock && (
        <p className="mx-5 mb-3 rounded-xl bg-soft p-3 text-xs text-sub">
          AI API 키가 없어 <b>예시 데이터</b>를 보여드려요. 캡처 내용과 다를 수 있어요.
        </p>
      )}
      <ul className="space-y-4 px-5 pb-4">
        {items.map((product) => (
          <li key={product.id} className="rounded-2xl border border-line p-3">
            <div className="flex gap-3">
              <ProductImage product={product} className="h-32 w-24 shrink-0" />
              <div className="min-w-0 text-sm">
                <p className="text-xs text-sub">{product.brand ?? "브랜드 미확인"}</p>
                <p className="font-bold">{product.name}</p>
                <p className="mt-1 text-base font-extrabold">{formatPrice(product.price)}</p>
                <p className="text-xs text-sub">
                  {product.mall ?? "쇼핑몰 미확인"} · {product.category}
                </p>
              </div>
            </div>
            <div className="mt-3">
              {editing === product.id ? (
                <EditForm
                  product={product}
                  onSave={(patch) => {
                    updateProduct(product.id, patch);
                    setEditing(null);
                    setConfirmed((ids) => [...ids, product.id]);
                  }}
                />
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-blush/60 p-2 pl-3">
                  <p className="mr-auto text-sm font-bold">
                    {confirmed.includes(product.id) ? "확인했어요" : "이 상품 맞아요?"}
                  </p>
                  {!confirmed.includes(product.id) && (
                    <button type="button" className={secondaryClass} onClick={() => setConfirmed((ids) => [...ids, product.id])}>
                      맞아요
                    </button>
                  )}
                  <button
                    type="button"
                    className={secondaryClass}
                    onClick={() => {
                      setConfirmed((ids) => ids.filter((id) => id !== product.id));
                      setEditing(product.id);
                    }}
                  >
                    아니에요
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      <BottomBar>
        <Link href="/summary" className={primaryClass}>
          정리 결과 보기
        </Link>
      </BottomBar>
    </>
  );
}
