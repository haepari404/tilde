"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { CAPTURE_COUNT_KEY, CAPTURE_KEY, DEVICE_DAILY_CAP, nextCount, type CaptureResult } from "@/lib/capture";
import { trackCaptureParsed } from "@/lib/analytics";
import { goHome } from "@/lib/nav";
import { Header } from "./ui";
import { useAbandon } from "./useAbandon";

const TIMEOUT_MS = 15_000;

/** 오늘 이 기기에서 더 보낼 수 있으면 횟수를 올린다. 저장을 못 쓰는 브라우저는 서버 한도에 맡긴다 */
function takeDeviceQuota() {
  try {
    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10); // KST
    const next = nextCount(JSON.parse(localStorage.getItem(CAPTURE_COUNT_KEY) ?? "null"), today);
    if (next.n > DEVICE_DAILY_CAP) return false;
    localStorage.setItem(CAPTURE_COUNT_KEY, JSON.stringify(next));
  } catch {}
  return true;
}

/** 넘겨받은 사진을 한 번 읽는다. 사진이 없으면 null */
async function readCapture(): Promise<CaptureResult | null> {
  const image = sessionStorage.getItem(CAPTURE_KEY);
  sessionStorage.removeItem(CAPTURE_KEY);
  if (!image) return null;
  const readId = crypto.randomUUID();
  if (!takeDeviceQuota()) {
    trackCaptureParsed(readId, { failure: "limit" }, { byDevice: true });
    return { ok: false, reason: "limit" };
  }
  const started = Date.now();
  const result = await send(image);
  trackCaptureParsed(readId, result.ok ? { items: result.items } : { failure: result.reason }, { ms: Date.now() - started });
  return result;
}

async function send(image: string): Promise<CaptureResult> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const res = await fetch("/api/read-capture", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image }), signal: abort.signal });
    if (!res.ok) return { ok: false, reason: "fail" };
    return (await res.json()) as CaptureResult;
  } catch {
    return { ok: false, reason: "fail" };
  } finally {
    clearTimeout(timer);
  }
}

/** 캡처를 읽는 동안의 화면. onDone은 읽기가 끝났을 때(사진이 없어도) 한 번 부른다 */
export function CaptureReading({ onDone }: { onDone: (result: CaptureResult | null) => void }) {
  const router = useRouter();
  useAbandon("reading");
  // 개발 모드에서 effect가 두 번 돌아도 요청은 한 번
  const request = useRef<Promise<CaptureResult | null>>(null);

  useEffect(() => {
    let alive = true; // 뒤로 간 뒤에 온 결과는 버린다
    request.current ??= readCapture();
    request.current.then((result) => {
      if (alive) onDone(result);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-1 flex-col">
      <Header onBack={() => goHome(router)} />
      <div role="status" className="flex flex-1 flex-col items-center justify-center px-[18px] pb-24 text-center">
        <span aria-hidden className="h-24 w-28 rotate-6 rounded-2xl border border-line bg-surface" />
        <h1 className="mt-7 text-2xl font-bold">상품을 읽고 있어요</h1>
        <p className="mt-1.5 text-base text-sub">보통 5초쯤 걸려요</p>
        <span aria-hidden className="mt-6 flex gap-2">
          {[0, 300, 600].map((delay) => (
            <span key={delay} className="size-2 animate-pulse rounded-full bg-pink" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </span>
      </div>
    </div>
  );
}
