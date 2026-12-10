import { Suspense } from "react";
import { TryFlow } from "@/components/TryFlow";

export default function TryPage() {
  return (
    <Suspense>
      <TryFlow />
    </Suspense>
  );
}
