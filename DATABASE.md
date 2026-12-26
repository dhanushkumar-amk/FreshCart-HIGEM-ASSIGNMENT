# Prisma data model blueprint

Use PostgreSQL, generated IDs, UTC timestamps, foreign keys and explicit indexes. Add createdAt and updatedAt to mutable records. Fields ending in Paise are integers.

| Entity | Core fields and constraints |
|---|---|
| User | unique normalized email, name, passwordHash, role CUSTOMER or ADMIN, budgetPaise optional |
| ResetToken | userId, unique tokenHash, expiresAt, usedAt |
| Address | userId, recipient, phone, street, city, state, pin |
| Category | unique slug, name, active |
| Product | categoryId, unique slug, name, description, imagePath, featured, active, ingredientKey |
| Variant | productId, unique sku, unit G or ML or PIECE, packSize, pricePaise, optional salePaise, stock, active |
| WishlistItem | unique userId + productId |
| Cart | unique userId, version, optional couponId |
| CartLine | unique cartId + variantId, quantity |
| Recipe | unique slug, name, baseServings, instructions |
| Ingredient | recipeId, ingredientKey, unit, baseQuantity, unique recipeId + ingredientKey + unit |
| Coupon | unique code, percent, minSubtotalPaise, startsAt, endsAt, active |
| Order | userId, requestKey, cartVersion, addressSnapshot JSON, subtotalPaise, discountPaise, deliveryPaise, totalPaise, couponCode, status, expiresAt, unique userId + requestKey |
| OrderLine | orderId, variantId, sku, name, packSize, unit, quantity, unitPricePaise |
| PaymentAttempt | orderId, unique simulationRef, outcome, resolvedAt |
| OrderEvent | orderId, actorId optional, status, createdAt |

Index product category and ingredientKey, order user and date, status and expiry, and all child foreign keys. Enforce positive pack sizes and line counts, nonnegative stock and prices, sale at most list price and coupon percent 1–100. Use migrations for database checks. For Auth.js credentials use JWT sessions and recheck current database roles on admin requests. Add adapter tables only if the chosen session design needs them.

Order amounts and address are snapshots. Never delete purchased variants. See PAYMENTS.md for transaction boundaries.
