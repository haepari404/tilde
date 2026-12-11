"use client";

import { useEffect } from "react";
import { captureSource } from "@/lib/analytics";

/** 어느 화면으로 들어와도 ?src=ut 를 먼저 기억해 둔다 (주소가 바뀐 뒤에도 유지) */
export function SourceCapture() {
  useEffect(() => {
    captureSource();
  }, []);
  return null;
}
