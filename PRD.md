# Product requirements

## Goal

A shopper can plan a meal for four, omit ingredients already at home, switch to lower-cost packs and place a simulated order. An administrator can manage the store and deliver that order in the demo.

## Storefront

Guests can browse featured items, ten categories, search by title, filter by category and price, sort by price, select pack sizes and manage a cart. Show original and sale prices where applicable. Disable unavailable packs. Require login for checkout, wishlist and order history. Support registration, login, logout, password reset, profile and multiple Indian delivery addresses.

Cart supports quantity edits, removal, one coupon and itemized totals. Apply sale price first. Apply one active percentage coupon to eligible subtotal, rounding down to paise. Charge ₹30 delivery below ₹499 after discount and zero otherwise. Empty carts cost zero. Show the fee before checkout. Provide order detail, status history, printable invoice with Save as PDF and cancellation before packing.

## Feature 1 • Recipe to Cart

Offer ten recipes. Choose 1–8 servings and toggle ingredients already at home. For each remaining ingredient compute ceil(base quantity × selected servings / base servings). For every compatible in-stock pack compute ceil(required / pack size). Choose the lowest total cost that covers the quantity with a single pack type. Break ties by less excess then SKU. Show required quantity, purchased quantity, pack count and price. Check capacity including existing cart lines. Show missing items and require explicit omission or replacement before adding. Merge selected packs in one atomic action. Prevent double submission.

## Feature 2 • Smart Budget Shopping

Accept an optional positive INR budget. Display final payable amount including delivery, remaining or excess amount, and percent used. Show a warning at 80% and over-budget messaging above 100%. Allow checkout after acknowledging excess. For each line, find alternatives in the same ingredient group with the same unit covering at least the current quantity. Check stock and recalculate the whole basket with coupon and delivery. Suggest only positive net savings. Show before and after totals. Apply one swap at a time and refresh suggestions. Never change items silently.

## Admin

Restrict dashboard, product and pack CRUD, stock, category management, coupon editing, recipe ingredients and order transitions to admins. Include customer list with minimal contact data, low-stock list at five packs or fewer, order counts and seven-day delivered revenue chart in India time. Exclude cancelled and unpaid orders. Label all revenue simulated.

## Boundaries

Single store, INR, simulated Dodo checkout only. Exclude COD, live money, real fulfilment, vendors, GPS, subscriptions, tax filing and AI. Use fictional delivery details in demonstrations.
