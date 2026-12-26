import { Suspense } from "react";
import { ProductDetail } from "@/components/shop";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <ProductDetail slug={slug} />
    </Suspense>
  );
}
