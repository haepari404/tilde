"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CAPTURE_COUNT_KEY, CAPTURE_KEY, DEVICE_DAILY_CAP, nextCount, type CaptureResult } from "@/lib/capture";
import { trackCaptureAbandoned, trackCaptureParsed } from "@/lib/analytics";
import { goHome } from "@/lib/nav";
import { Header } from "./ui";
import { useAbandon } from "./useAbandon";

const TIMEOUT_MS = 15_000;
/** 이만큼 지나면 직접 입력으로 넘어가는 링크를 보여 준다 */
const SLOW_MS = 3_500;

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

  // 화면에만 보여 주는 고른 사진. 어디에도 새로 저장하지 않는다
  const [photo, setPhoto] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, []);

  // 기다리지 않고 직접 입력. 화면이 내려가면서 늦게 온 결과는 버려진다
  function skip() {
    trackCaptureAbandoned("reading");
    window.history.replaceState(null, "", "/try?step=0");
  }

  useEffect(() => {
    const image = sessionStorage.getItem(CAPTURE_KEY); // readCapture가 지우기 전에
    if (image) setPhoto(image);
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
        <span aria-hidden className="relative block h-56 w-40 overflow-hidden rounded-2xl border border-line bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo && <img src={photo} alt="" className="size-full object-cover object-top" />}
          <span className="m-shimmer absolute inset-0" />
        </span>
        <h1 className="mt-7 text-lg font-bold">상품명과 가격을 읽고 있어요</h1>
        <div className="mt-3 h-11">
          {slow && (
            <button type="button" onClick={skip} className="m-rise min-h-11 px-4 text-xs text-sub underline">
              직접 입력으로 넘어가기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
