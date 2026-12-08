"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ProductImage } from "@/components/ProductImage";
import { BackHeader, BottomBar, Empty, Loading, primaryClass } from "@/components/ui";
import { trackResultViewed } from "@/lib/analytics";
import { groupByCategory, summaryLine } from "@/lib/products";
import { useProducts } from "@/lib/store";

export default function Summary() {
  const { products, loaded } = useProducts();
  const groups = groupByCategory(products);
  const tracked = useRef(false);

  useEffect(() => {
    if (!loaded || products.length === 0 || tracked.current) return;
    tracked.current = true;
    trackResultViewed(products.length, groupByCategory(products).length);
  }, [loaded, products]);

  if (!loaded) return <Loading />;
  if (products.length === 0) return <Empty />;

  return (
    <>
      <BackHeader />
      <div className="px-5 pb-4">
        <h1 className="text-[26px] font-extrabold leading-tight">{summaryLine(products)}</h1>
        <p className="mt-2 text-sm text-sub">종류별로 묶고 가격순으로 정리했어요</p>
        <div className="mt-4 h-0.5 bg-brand" />
        <ul className="mt-8 grid grid-cols-2 gap-3">
          {groups.map((group) => (
            <li
              key={group.category}
              className={`rounded-2xl p-3 ${group.items.length === groups[0].items.length ? "bg-blush" : "bg-soft"}`}
            >
              <p className="text-sm font-bold">
                {group.category} {group.items.length}
              </p>
              <div className="mt-3 flex pl-1">
                {group.items.slice(0, 4).map((product, i) => (
                  <ProductImage
                    key={product.id}
                    product={product}
                    className={`-ml-1 h-12 w-10 border-2 border-white shadow-sm ${i % 2 ? "rotate-6" : "-rotate-6"}`}
                  />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <BottomBar>
        <Link href="/list" className={primaryClass}>
          비교하고 결정하기
        </Link>
      </BottomBar>
    </>
  );
}
