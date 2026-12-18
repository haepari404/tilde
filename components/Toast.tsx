"use client";

import { useEffect, useState } from "react";
import { takeToast } from "@/lib/toast";

const SHOW_MS = 2000;

export function Toast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const next = takeToast();
    if (!next) return;
    setMessage(next);
    const timer = setTimeout(() => setMessage(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!message) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] z-50 flex justify-center px-5">
      <p role="status" className="rounded-full border border-line bg-surface-2 px-4 py-2.5 text-sm font-bold text-ink">
        {message}
      </p>
    </div>
  );
}
