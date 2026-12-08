"use client";

import Link from "next/link";
import { BuyLink } from "@/components/BuyLink";
import { DecisionButtons } from "@/components/DecisionButtons";
import { RankRow, rowBoxClass } from "@/components/RankRow";
import { BottomBar, Empty, Loading, primaryClass } from "@/components/ui";
import { UploadInput } from "@/components/UploadInput";
import { groupByCategory, summaryLine } from "@/lib/products";
import { useProducts } from "@/lib/store";

export default function List() {
  const { products, loaded, decide, error } = useProducts();
  if (!loaded) return <Loading />;
  if (products.length === 0) return <Empty />;

  return (
    <>
      <header className="px-5 pt-5">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold">정리 결과</h1>
          <div className="text-right">
            <UploadInput label="더 올리기" className="block py-2 text-sm font-bold text-brand" />
          </div>
        </div>
        <p className="text-sm text-sub">{summaryLine(products)}</p>
        {error && <p role="alert" className="mt-1 text-xs text-brand">{error}</p>}
      </header>
      <div className="space-y-7 px-5 py-5">
        {groupByCategory(products).map((group) => {
          const priced = group.items.filter((p) => p.price !== null).length;
          return (
            <section key={group.category}>
              <h2 className="mb-2 text-base font-bold">
                {group.category} <span className="text-sub">{group.items.length}</span>
              </h2>
              <ol className="space-y-2">
                {group.items.map((product, i) => (
                  <li key={product.id} className={rowBoxClass(i === 0)}>
                    <RankRow product={product} rank={i + 1} highlight={i === 0} cheapest={i === 0 && priced >= 2} />
                    <div className="mt-3">
                      <DecisionButtons value={product.decision} onChange={(d) => decide(product.id, d)} />
                    </div>
                    {product.decision === "살래요" && (
                      <div className="text-right">
                        <BuyLink product={product} />
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
      <BottomBar>
        <Link href="/" className={primaryClass}>
          결정 마치기
        </Link>
      </BottomBar>
    </>
  );
}
