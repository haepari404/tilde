"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { secondaryClass } from "@/components/ui";
import { compressImage, cropImage } from "@/lib/image";
import { useProducts } from "@/lib/store";
import type { ExtractResponse, Product } from "@/lib/types";
import { addToBatch, clearQueue, getBatch, getQueue } from "@/lib/upload-queue";

type Failure = { file: File; index: number; message: string };

export default function Reading() {
  const router = useRouter();
  const { addProducts } = useProducts();
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(0);
  const [busy, setBusy] = useState(true);
  const [failures, setFailures] = useState<Failure[]>([]);
  const [found, setFound] = useState(0);
  const started = useRef(false);

  async function read(file: File, index: number) {
    const sourceImage = await compressImage(file);
    const response = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: sourceImage, index }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body) throw new Error(body?.error ?? "읽지 못했어요");
    const { products, mock } = body as ExtractResponse;
    const now = Date.now();
    const items: Product[] = await Promise.all(
      products.map(async ({ box, ...info }, i) => {
        const image = await cropImage(sourceImage, box);
        return {
          ...info,
          id: crypto.randomUUID(),
          image,
          sourceImage,
          useThumbnail: image === null,
          decision: "미정" as const,
          createdAt: now + i,
          decidedAt: null,
        };
      }),
    );
    addToBatch(await addProducts(items), Boolean(mock));
    return products.length;
  }

  async function run(queue: { file: File; index: number }[]) {
    setBusy(true);
    setFailures([]);
    setDone(0);
    setTotal(queue.length);
    const failed: Failure[] = [];
    let count = 0;
    for (const { file, index } of queue) {
      try {
        count += await read(file, index);
      } catch (error) {
        failed.push({ file, index, message: error instanceof Error ? error.message : "읽지 못했어요" });
      }
      setDone((n) => n + 1);
    }
    setFound((n) => n + count);
    setFailures(failed);
    setBusy(false);
    if (failed.length === 0 && (getBatch()?.ids.length ?? 0) > 0) router.replace("/confirm");
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const files = getQueue();
    if (files.length === 0) {
      router.replace("/");
      return;
    }
    clearQueue();
    run(files.map((file, index) => ({ file, index })));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 화면 진입 시 한 번만 실행
  }, []);

  if (busy) {
    return (
      <div className="m-auto w-full px-10 text-center" role="status">
        <p className="text-xl font-extrabold">캡처를 읽고 있어요</p>
        <p className="mt-2 text-sm text-sub">{done}/{total}장</p>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-soft">
          <div className="h-full bg-brand transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
      </div>
    );
  }

  const added = getBatch()?.ids.length ?? 0;
  return (
    <div className="m-auto w-full px-5 text-center">
      {failures.length > 0 ? (
        <>
          <p className="text-lg font-extrabold">{failures.length}장을 읽지 못했어요</p>
          <ul className="mt-4 space-y-2 text-left">
            {failures.map((f) => (
              <li key={f.index} className="rounded-xl bg-soft p-3 text-sm">
                <p className="truncate font-bold">{f.file.name}</p>
                <p className="text-xs text-sub">{f.message}</p>
              </li>
            ))}
          </ul>
          <button type="button" className={`${secondaryClass} mt-4 w-full`} onClick={() => run(failures)}>
            다시 시도
          </button>
        </>
      ) : (
        <p className="text-lg font-extrabold">
          {found === 0 ? "찜 목록 화면을 올려주세요" : "이미 모아둔 상품이에요"}
        </p>
      )}
      {added > 0 && (
        <Link href="/confirm" className="mt-3 block py-2 text-sm underline">
          읽은 상품만 보기
        </Link>
      )}
      <Link href="/" className="mt-1 block py-2 text-sm text-sub underline">
        홈으로
      </Link>
    </div>
  );
}
