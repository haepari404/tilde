import { Suspense } from "react";
import { SavedResult } from "@/components/SavedResult";

export default function SavedPage() {
  return (
    <Suspense>
      <SavedResult />
    </Suspense>
  );
}
