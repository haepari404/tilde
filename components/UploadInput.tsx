"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_FILES } from "@/lib/types";
import { setQueue } from "@/lib/upload-queue";

export function UploadInput({ label, className }: { label: string; className: string }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    if (files.length > MAX_FILES) {
      setMessage(`한 번에 ${MAX_FILES}장까지 올릴 수 있어요. 다시 골라주세요.`);
      return;
    }
    setQueue(files);
    router.push("/reading");
  }

  return (
    <>
      {message && <p role="alert" className="mb-2 text-center text-xs text-brand">{message}</p>}
      <label className={`${className} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2`}>
        {label}
        <input type="file" accept="image/png,image/jpeg" multiple onChange={onChange} className="sr-only" />
      </label>
    </>
  );
}
