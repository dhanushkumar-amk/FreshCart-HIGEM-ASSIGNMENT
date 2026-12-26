import { Suspense } from "react";
import { Simulator } from "@/components/orders";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <Simulator id={id} />
    </Suspense>
  );
}
