# Route handler contract

Prefix all paths with /api. Validate JSON, params and query strings with Zod. Return {data} or {error:{code,message,fields}}. Use 201 for creation, 400 for invalid input, 401 for missing login, 403 for forbidden actions, 404 for missing or inaccessible user resources, 409 for stale state and 429 for throttling.

| Access | Method and path | Input or effect |
|---|---|---|
| Public | GET /categories, /products, /products/[slug] | q, category, min, max, sort, page, limit capped at 48 |
| Public | GET /recipes, /recipes/[slug] | Include ingredient quantities |
| Public | POST /recipes/[slug]/preview | servings, omittedIds, guest lines if needed |
| Public | GET and POST /auth/[...nextauth] | Auth.js session and login |
| Public | POST /register, /forgot-password, /reset-password | Validate credentials or single-use reset token |
| Owner | GET and PATCH /me | name and budgetPaise |
| Owner | GET and POST /addresses, PATCH and DELETE /addresses/[id] | Owned delivery details |
| Owner | GET /wishlist, PUT and DELETE /wishlist/[productId] | Idempotent favourites |
| Owner | GET /cart, PUT /cart/lines/[variantId], DELETE /cart/lines/[variantId] | Absolute quantity and expected version |
| Owner | POST /cart/merge, /cart/recipe, /cart/swap | Validate lines, recipe selections or replacement against cart version |
| Owner | PUT and DELETE /cart/coupon | Apply code or remove |
| Owner | GET /cart/suggestions | Ranked net savings |
| Owner | POST /orders | addressId, cartVersion, requestKey, expectedTotalPaise, budgetAcknowledged |
| Owner | GET /orders, /orders/[id], /orders/[id]/invoice | Paginated history, detail and printable receipt |
| Owner | POST /orders/[id]/simulate | simulationRef and SUCCESS, FAILURE or CANCEL |
| Owner | POST /orders/[id]/retry, /orders/[id]/cancel | New attempt or eligible cancellation |
| Admin | GET /admin/stats, /admin/customers, /admin/orders | Summary and paginated lists |
| Admin | PATCH /admin/orders/[id] | Next legal status only |
| Admin | GET and POST /admin/{resource}, PATCH and DELETE /admin/{resource}/[id] | products, variants, categories, coupons, recipes |
| Admin | POST /admin/images | Validate and upload optional image |

Every cart mutation increments version and returns the full repriced cart. Reject stale writes and reload. For guest interactions use the same pricing functions locally and revalidate on merge. A repeated merge with the original version must never duplicate quantities.
