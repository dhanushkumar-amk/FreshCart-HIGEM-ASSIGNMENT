import { Suspense } from "react";
import { RecipeDetail } from "@/components/recipes";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<div className="container page">Loading�</div>}>
      <RecipeDetail slug={slug} />
    </Suspense>
  );
}
