import { Suspense } from "react";
import { Home } from "@/components/shop";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Home />
    </Suspense>
  );
}
