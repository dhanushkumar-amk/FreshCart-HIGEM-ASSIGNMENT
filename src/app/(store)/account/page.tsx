import { Suspense } from "react";
import { Account } from "@/components/account";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Account />
    </Suspense>
  );
}
