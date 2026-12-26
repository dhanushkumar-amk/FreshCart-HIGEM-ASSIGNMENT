import { Suspense } from "react";
import { Orders } from "@/components/orders";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Orders />
    </Suspense>
  );
}
