"use client";

import { useEffect, useState } from "react";
import { applyRecordingSwitch } from "@/lib/analytics";

/** ?me=1 / ?me=0 를 처리하고, 이 기기의 기록이 꺼져 있으면 맨 아래에 작게 알린다 */
export function RecordingOffNotice() {
  const [off, setOff] = useState(false);
  useEffect(() => setOff(applyRecordingSwitch()), []);
  if (!off) return null;
  return (
    <p className="pointer-events-none fixed inset-x-0 bottom-0.5 z-50 text-center text-[10px] leading-none text-sub">기록 꺼짐</p>
  );
}
