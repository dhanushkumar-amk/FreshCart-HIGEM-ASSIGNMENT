# Acceptance checks

Use Vitest for domain tests and Playwright for customer and admin journeys. Run database tests on an isolated test database. Never clean a shared database.

| Scenario | Expected result |
|---|---|
| Tomato rice, 4 servings, omit oil | 500 g rice, 500 g tomatoes, 250 g onion and 50 g chilli powder purchased. ₹102 subtotal and ₹132 payable |
| 501 g rice needed | One 1 kg Everyday pack at ₹78 beats two 500 g packs at ₹80 |
| One ingredient unavailable | Explain which ingredient failed. No partial cart write |
| ₹500 basket replaced by ₹490 basket without coupon | New total ₹520 with delivery. Suppress the swap |
| ₹550 subtotal with SAVE10 | ₹55 discount, ₹30 fee, ₹525 final |
| ₹120 budget and ₹132 payable | 110% used, ₹12 over and acknowledgement required |
| Duplicate successful simulation | Exactly one stock deduction and one confirmed order |
| Failure then retry | Cart preserved, new attempt, old attempt cannot succeed |
| Two buyers claim last pack | One success, one stock conflict, no negative stock |
| Cancel twice before packing | One restoration, one reversal, no duplicate refund |
| Cross-user order ID or admin URL | No other account data returned |
| Product edited after purchase | Invoice retains original name and price |
| Invalid payment mode | Checkout disabled, no external request |

Require npm run lint, npm run typecheck, npm test, npm run build and npm run test:e2e scripts. Record failures and skipped checks. Test keyboard checkout, mobile widths, broken images and empty states manually.
