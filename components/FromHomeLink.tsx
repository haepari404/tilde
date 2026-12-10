"use client";

import Link from "next/link";
import { markFromHome } from "@/lib/nav";

/** 홈에서 입력·질문으로 들어가는 링크. 들어갈 때 "홈에서 왔다"는 표시를 남긴다 */
export function FromHomeLink({ href, className, children, onClick }: { href: string; className?: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <Link href={href} className={className} onClick={() => {
        markFromHome();
        onClick?.();
      }}>
      {children}
    </Link>
  );
}
