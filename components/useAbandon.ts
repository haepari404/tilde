"use client";

import { useEffect } from "react";
import { trackCaptureAbandoned } from "@/lib/analytics";

/**
 * 캡처 화면에서 /try 밖으로 나가면 센다 (버튼, 휴대폰 뒤로가기, 로고 링크 모두).
 * 다음 단계로 넘어가는 것은 /try 안이라 세지 않는다
 */
export function useAbandon(at: "reading" | "confirm") {
  useEffect(
    () => () => {
      if (window.location.pathname !== "/try") trackCaptureAbandoned(at);
    },
    [at],
  );
}
