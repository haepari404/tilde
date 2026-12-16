"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_LABEL, guessCategory, withRo, type Category } from "@/lib/category";
import { MALLS, type Item, type Mall } from "@/lib/types";
import { BottomBar, primaryClass } from "./ui";

const field = "mt-2 h-13 w-full rounded-xl border border-line px-4 text-base text-ink";

export function ItemForm({ initial, onSubmit }: { initial: Item | null; onSubmit: (item: Item, categorySource: "auto" | "manual") => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState(initial?.price.toString() ?? "");
  const [mall, setMall] = useState<Mall | null>(initial?.mall ?? null);
  const [category, setCategory] = useState<Category>(initial?.category ?? guessCategory(initial?.name ?? ""));
  const [manual, setManual] = useState(false); // 직접 고르면 이름을 바꿔도 자동 판별로 덮어쓰지 않는다
  const [open, setOpen] = useState(false);
  const guessedFor = useRef(initial?.name.trim() ?? "");
  const trimmed = name.trim();

  // 입력을 멈추고 0.3초 뒤 다시 판별
  useEffect(() => {
    if (manual || trimmed === guessedFor.current) return;
    const timer = setTimeout(() => {
      guessedFor.current = trimmed;
      setCategory(guessCategory(trimmed));
    }, 300);
    return () => clearTimeout(timer);
  }, [trimmed, manual]);

  const valid = name.trim() !== "" && Number(price) > 0 && mall !== null;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!valid) return;
    // 제출 직전에 판별 대기 중인 이름이 있으면 바로 반영
    const final = manual || trimmed === guessedFor.current ? category : guessCategory(trimmed);
    onSubmit({ id: initial?.id ?? crypto.randomUUID(), name: trimmed, price: Number(price), mall, category: final }, manual ? "manual" : "auto");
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
        {trimmed !== "" && (
          <div className="-mt-2" aria-live="polite">
            {open ? (
              <div className="flex flex-wrap gap-2" role="group" aria-label="카테고리 고르기">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={c === category}
                    onClick={() => {
                      setCategory(c);
                      setManual(true);
                      setOpen(false);
                    }}
                    className={`min-h-11 rounded-full px-3.5 text-xs font-bold ${c === category ? "bg-ink text-white" : "bg-soft text-sub"}`}
                  >
                    {CATEGORY_LABEL[c]}
                  </button>
                ))}
              </div>
            ) : (
              <div className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-soft px-3.5 text-xs text-sub">
                <span>{withRo(category)} 볼게요 ·</span>
                <button type="button" onClick={() => setOpen(true)} className="min-h-11 font-bold underline">
                  바꾸기
                </button>
              </div>
            )}
          </div>
        )}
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
