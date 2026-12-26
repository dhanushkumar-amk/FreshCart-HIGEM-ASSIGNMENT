import { Suspense } from "react";
import { AuthForm } from "@/components/auth-forms";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <AuthForm mode="reset-password" />
    </Suspense>
  );
}
