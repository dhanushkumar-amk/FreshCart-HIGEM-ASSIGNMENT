import fs from "node:fs";
const routes = {
  "": "Home",
  shop: "Shop",
  "products/[slug]": "ProductDetail",
  recipes: "Recipes",
  "recipes/[slug]": "RecipeDetail",
  cart: "Cart",
  checkout: "Checkout",
  "checkout/simulate/[id]": "Simulator",
  orders: "Orders",
  "orders/[id]": "OrderDetail",
  "orders/[id]/invoice": "OrderDetail",
  account: "Account",
  wishlist: "Wishlist",
  login: "AuthForm",
  register: "AuthForm",
  "forgot-password": "AuthForm",
  "reset-password": "AuthForm",
};
const modules = {
  Home: "shop",
  Shop: "shop",
  ProductDetail: "shop",
  Recipes: "recipes",
  RecipeDetail: "recipes",
  Cart: "cart",
  Checkout: "orders",
  Simulator: "orders",
  Orders: "orders",
  OrderDetail: "orders",
  Account: "account",
  Wishlist: "account",
  AuthForm: "auth-forms",
};
for (const [route, component] of Object.entries(routes)) {
  const dir = `src/app/(store)/${route}`;
  fs.mkdirSync(dir, { recursive: true });
  const param = route.includes("[slug]")
    ? "slug"
    : route.includes("[id]")
      ? "id"
      : null;
  const props = param
    ? `${param}={${param}}`
    : component === "AuthForm"
      ? `mode="${route}"`
      : "";
  fs.writeFileSync(
    `${dir}/page.tsx`,
    `import {Suspense} from 'react';\nimport {${component}} from '@/components/${modules[component]}';\nexport default ${param ? "async " : ""}function Page(${param ? `{params}:{params:Promise<{${param}:string}>}` : ""}){${param ? `const {${param}}=await params;` : ""}return <Suspense fallback={<div className="container page">Loading�</div>}><${component} ${props}/></Suspense>}`,
  );
}
