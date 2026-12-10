"use client";

import { useState } from "react";
import { MALLS, type Item, type Mall } from "@/lib/types";
import { BottomBar, primaryClass } from "./ui";

const field = "mt-2 h-13 w-full rounded-xl border border-line px-4 text-base text-ink";

export function ItemForm({ initial, onSubmit }: { initial: Item | null; onSubmit: (item: Item) => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState(initial?.price.toString() ?? "");
  const [mall, setMall] = useState<Mall | null>(initial?.mall ?? null);
  const valid = name.trim() !== "" && Number(price) > 0 && mall !== null;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!valid) return;
    onSubmit({ id: initial?.id ?? crypto.randomUUID(), name: name.trim(), price: Number(price), mall });
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <div className="space-y-5 px-5 pt-4">
        <h1 className="text-2xl font-extrabold leading-tight">
          요즘 제일 고민되는
          <br />상품 하나만 알려주세요
        </h1>
        <label className="block text-sm font-bold">
          상품명
          <input className={field} value={name} maxLength={60} enterKeyHint="next" placeholder="예: 크롭 가디건" onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block text-sm font-bold">
          가격
          <input
            className={field}
            inputMode="numeric"
            placeholder="예: 59,000"
            value={price ? Number(price).toLocaleString("ko-KR") : ""}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 8))}
          />
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-bold">쇼핑몰</legend>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
            {MALLS.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mall === m}
                onClick={() => setMall(m)}
                className={`h-11 shrink-0 rounded-full border px-3.5 text-sm font-bold whitespace-nowrap ${
                  mall === m ? "border-ink bg-soft text-ink" : "border-line"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <BottomBar>
        <button type="submit" disabled={!valid} className={primaryClass}>
          다음
        </button>
      </BottomBar>
    </form>
  );
}
