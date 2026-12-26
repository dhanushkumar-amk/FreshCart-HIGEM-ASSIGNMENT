# Dodo Payments • Local simulation only

The user-selected scope is a classroom simulation. Display “Dodo Payments — simulation only · No real money” above the checkout and on every receipt. Use a local screen, clearly identified as a student mock. No provider connection, hosted checkout, SDK, API keys, card fields, UPI IDs, webhooks or real charges. Reject any PAYMENT_MODE other than dodo_simulation. Never treat this demo as payment evidence.

## Lifecycle

1. On Place order, authenticate, verify address ownership and reprice the cart. Reject empty, stale, out-of-stock or unacknowledged over-budget requests. Reuse an existing order for the same user and request key. Snapshot lines and totals. Create PENDING_PAYMENT with a 15-minute expiry and one PENDING attempt identified by a random SIM- reference. Do not reserve stock.
2. Show three buttons on the local simulator. Only the owner may submit an outcome for the current pending attempt. A URL parameter cannot change an order.
3. SUCCESS runs one transaction. Lock or conditionally claim the pending order and attempt, check expiry and cart version, then decrement each variant only if stock covers quantity. Mark attempt SUCCESS, order CONFIRMED, append history and clear the matching cart. Roll back all writes on any conflict. Show a retryable error for temporary failures. If stock or cart changed, cancel the stale draft and require a new quote.
4. FAILURE closes the attempt as FAILURE and keeps the cart. Allow a new attempt for the same unexpired pending order after checking its version. CANCEL closes the attempt and order, retaining the cart. Expired drafts become CANCELLED on access and cannot succeed.
5. Repeated identical outcomes return the saved result. Reject conflicting or stale outcomes with 409. Concurrent attempts must never decrement stock twice.
6. Admin progression is CONFIRMED → PACKED → SHIPPED → DELIVERED. Owner cancellation of CONFIRMED before packing atomically restores stock once, records a simulated reversal and sets CANCELLED. Preserve the original success history. No real refund exists.

Print order ID, simulation reference, line items, discount, fee, total and status. Watermark every invoice “DEMO • NO PAYMENT COLLECTED”.
