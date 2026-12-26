import { Suspense } from "react";
import { Cart } from "@/components/cart";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Cart />
    </Suspense>
  );
}
