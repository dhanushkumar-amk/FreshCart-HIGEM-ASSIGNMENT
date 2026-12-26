import { Suspense } from "react";
import { Checkout } from "@/components/orders";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Checkout />
    </Suspense>
  );
}
