"use client";

import { useState } from "react";
import { isCategory } from "@/lib/products";
import { CATEGORIES, MALLS, type Mall, type Product } from "@/lib/types";
import { secondaryClass } from "./ui";

const field = "mt-1 h-11 w-full rounded-xl border border-line bg-white px-3 text-base";

export function EditForm({ product, onSave }: { product: Product; onSave: (patch: Partial<Product>) => void }) {
  const [name, setName] = useState(product.name);
  const [brand, setBrand] = useState(product.brand ?? "");
  const [price, setPrice] = useState(product.price?.toString() ?? "");
  const [mall, setMall] = useState<string>(product.mall ?? "");
  const [category, setCategory] = useState<string>(product.category);
  const [useThumbnail, setUseThumbnail] = useState(product.useThumbnail);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const digits = price.replace(/\D/g, "");
    onSave({
      name: name.trim() || product.name,
      brand: brand.trim() || null,
      price: digits ? Number(digits) : null,
      mall: (mall || null) as Mall | null,
      category: isCategory(category) ? category : product.category,
      useThumbnail,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-xs font-bold text-sub">
      <label className="block">
        상품명
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block">
        브랜드
        <input className={field} value={brand} onChange={(e) => setBrand(e.target.value)} />
      </label>
      <label className="block">
        가격
        <input className={field} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          쇼핑몰
          <select className={field} value={mall} onChange={(e) => setMall(e.target.value)}>
            <option value="">미확인</option>
            {MALLS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="block">
          종류
          <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      {product.image && (
        <button type="button" className={`${secondaryClass} w-full text-ink`} onClick={() => setUseThumbnail(!useThumbnail)}>
          {useThumbnail ? "잘라낸 사진 쓰기" : "사진이 달라요"}
        </button>
      )}
      {useThumbnail && <p className="font-normal">원본 캡처를 대신 보여드려요.</p>}
      <button type="submit" className={`${secondaryClass} w-full text-ink`}>수정 완료</button>
    </form>
  );
}
