import { Suspense } from "react";
import { Recipes } from "@/components/recipes";
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Recipes />
    </Suspense>
  );
}
