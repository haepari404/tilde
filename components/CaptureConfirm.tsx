"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { trackCaptureConfirmed } from "@/lib/analytics";
import { editedFields, type CaptureItem } from "@/lib/capture";
import { CATEGORY_LABEL, type Category } from "@/lib/category";
import { formatPrice } from "@/lib/format";
import { goHome } from "@/lib/nav";
import { MALLS, type Item } from "@/lib/types";
import { CategorySheet } from "./CategorySheet";
import { Header, primaryClass } from "./ui";
import { useAbandon } from "./useAbandon";

type Editing = "mall" | "name" | "price" | null;

const draftOf = (item: CaptureItem) => ({ name: item.name, price: item.price?.toString() ?? "", mall: item.mall, category: item.category });
const rowClass = "flex min-h-11 w-full items-center justify-between gap-3 text-left";
const labelClass = "shrink-0 text-xs text-sub";
const valueClass = "min-w-0 text-right text-xs font-bold break-words";
const inputClass = "h-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-2.5 text-right text-lg font-bold text-ink"; // 16px 미만이면 iOS가 확대한다
const missing = <span className="text-pink">입력해 주세요</span>;

/** 캡처에서 읽은 상품을 확인하고 고치는 화면 (Figma 87:1714) */
export function CaptureConfirm({ items, onSubmit }: { items: CaptureItem[]; onSubmit: (item: Item, source: "capture" | "manual") => void }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState(() => draftOf(items[0]));
  const [editing, setEditing] = useState<Editing>(null);
  const [sheet, setSheet] = useState(false);
  const name = draft.name.trim();
  const price = Number(draft.price);
  const valid = name !== "" && price > 0;
  useAbandon("confirm");

  function confirm() {
    const final = { name, price, mall: draft.mall, category: draft.category };
    trackCaptureConfirmed(editedFields(items[index], final), index, items.length);
    onSubmit({ id: crypto.randomUUID(), ...final }, draft.category === items[index].category ? "capture" : "manual");
  }

  // 다른 상품을 고르면 고친 내용은 버린다
  function choose(next: number) {
    if (next === index) return;
    setIndex(next);
    setDraft(draftOf(items[next]));
    setEditing(null);
  }

  function pickCategory(category: Category) {
    setSheet(false);
    setDraft((d) => ({ ...d, category }));
  }

  const done = (event: React.KeyboardEvent<HTMLInputElement>) => event.key === "Enter" && !event.nativeEvent.isComposing && setEditing(null);

  return (
    <div className="flex flex-1 flex-col pb-10">
      <Header onBack={() => goHome(router)} />
      <div className="px-[18px] pt-4">
        {items.length > 1 && (
          <div className="mb-3">
            <p className="text-xs text-sub">캡처에 상품이 {items.length}개 있어요</p>
            <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto p-0.5">
              {items.map((it, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => choose(i)}
                  className={`min-h-9 max-w-48 shrink-0 truncate rounded-full border px-3 text-xs font-bold ${i === index ? "border-pink bg-pink text-bg" : "border-line text-sub"}`}
                >
                  {it.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-verdict border border-line bg-surface px-5 py-[22px]">
          <div className="flex justify-between text-xs text-sub">
            <span>캡처에서 읽었어요</span>
            <span>고칠 수 있어요</span>
          </div>
          <h1 className="mt-4 text-2xl font-bold">이 상품이 맞나요?</h1>

          <div className="mt-4 divide-y divide-line rounded-2xl bg-surface-2 px-4">
            <button type="button" onClick={() => setSheet(true)} className={rowClass}>
              <span className={labelClass}>카테고리</span>
              <span className={valueClass}>{CATEGORY_LABEL[draft.category]}</span>
            </button>

            <div>
              <button type="button" aria-expanded={editing === "mall"} onClick={() => setEditing(editing === "mall" ? null : "mall")} className={rowClass}>
                <span className={labelClass}>쇼핑몰</span>
                <span className={valueClass}>{draft.mall}</span>
              </button>
              {editing === "mall" && (
                <div role="group" aria-label="쇼핑몰" className="flex flex-wrap justify-end gap-1.5 pb-3">
                  {MALLS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={draft.mall === m}
                      onClick={() => {
                        setDraft((d) => ({ ...d, mall: m }));
                        setEditing(null);
                      }}
                      className={`min-h-9 rounded-full border px-3 text-xs font-bold ${draft.mall === m ? "border-pink bg-pink text-bg" : "border-line text-sub"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {editing === "name" ? (
              <label className={rowClass}>
                <span className={labelClass}>상품명</span>
                <input autoFocus className={inputClass} value={draft.name} maxLength={60} enterKeyHint="done" onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} onBlur={() => setEditing(null)} onKeyDown={done} />
              </label>
            ) : (
              <button type="button" onClick={() => setEditing("name")} className={rowClass}>
                <span className={labelClass}>상품명</span>
                <span className={valueClass}>{name || missing}</span>
              </button>
            )}

            {editing === "price" ? (
              <label className={rowClass}>
                <span className={labelClass}>가격</span>
                <input
                  autoFocus
                  className={inputClass}
                  inputMode="numeric"
                  enterKeyHint="done"
                  value={draft.price ? price.toLocaleString("ko-KR") : ""}
                  onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 8) }))}
                  onBlur={() => setEditing(null)}
                  onKeyDown={done}
                />
              </label>
            ) : (
              <button type="button" onClick={() => setEditing("price")} className={rowClass}>
                <span className={labelClass}>가격</span>
                <span className={valueClass}>{price > 0 ? formatPrice(price) : missing}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!valid}
            className={`${primaryClass} mt-4`}
            onClick={confirm}
          >
            네, 이 상품으로 물어봐요
          </button>
          <button type="button" onClick={() => goHome(router)} className="mx-auto mt-2 flex min-h-11 items-center px-4 text-xs text-sub underline">
            다른 사진 고르기
          </button>
        </div>
      </div>
      {sheet && <CategorySheet current={draft.category} onPick={pickCategory} onClose={() => setSheet(false)} />}
    </div>
  );
}
