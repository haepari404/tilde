"use client";

import { useState } from "react";
import { guessCategory } from "@/lib/category";
import { MALLS, type Item, type Mall } from "@/lib/types";
import { primaryClass } from "./ui";

const label = "block text-xs font-bold text-sub";
const field = "mt-3 h-12 w-full rounded-2xl border border-line bg-surface-2 px-3.5 text-lg font-normal text-ink placeholder:text-sub"; // 16px 미만이면 iOS가 확대한다

/** 직접 입력 카드: 쇼핑몰, 상품명, 가격. 카테고리는 이름으로 정하고 1번 질문에서 바꿀 수 있다 */
export function ItemForm({ initial, onSubmit }: { initial: Item | null; onSubmit: (item: Item) => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState(initial?.price.toString() ?? "");
  const [mall, setMall] = useState<Mall | null>(initial?.mall ?? null);
  const trimmed = name.trim();
  const valid = trimmed !== "" && Number(price) > 0 && mall !== null;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!valid) return;
    const category = initial && initial.name === trimmed ? initial.category : guessCategory(trimmed);
    onSubmit({ id: initial?.id ?? crypto.randomUUID(), name: trimmed, price: Number(price), mall, category });
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
      <fieldset className="min-w-0">
        <legend className={`${label} mb-3`}>쇼핑몰</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {MALLS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mall === m}
              onClick={() => setMall(m)}
              className={`min-h-9 rounded-full border px-3 text-xs font-bold ${mall === m ? "border-pink bg-pink text-bg" : "border-line text-sub"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </fieldset>
      <label className={label}>
        상품명
        <input className={field} value={name} maxLength={60} enterKeyHint="next" placeholder="예: 울 블렌드 크롭 가디건" onChange={(e) => setName(e.target.value)} />
      </label>
      <label className={label}>
        가격
        <input
          className={field}
          inputMode="numeric"
          placeholder="예: 59,000원"
          value={price ? Number(price).toLocaleString("ko-KR") : ""}
          onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 8))}
        />
      </label>
      <button type="submit" disabled={!valid} className={primaryClass}>
        질문 시작하기
      </button>
    </form>
  );
}
