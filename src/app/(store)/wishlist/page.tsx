import { Suspense } from "react";
import { Wishlist } from "@/components/account";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Wishlist />
    </Suspense>
  );
}
