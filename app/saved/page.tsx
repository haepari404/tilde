import { Suspense } from "react";
import { SavedScreen } from "@/components/SavedScreen";

export default function SavedPage() {
  return (
    <Suspense>
      <SavedScreen />
    </Suspense>
  );
}
