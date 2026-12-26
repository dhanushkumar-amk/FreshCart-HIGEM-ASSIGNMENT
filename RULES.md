# Implementation rules

- Use a single Next.js deployment. Avoid a separate backend, AI services, queues and microservices.
- Default to Server Components. Use client components for forms, cart interactions and charts. Keep secrets in server-only modules.
- Use integer paise for all money and whole g, ml or pieces for pack quantities. Format INR using en-IN. Never combine incompatible units.
- Store the guest cart locally. On sign-in merge by variant once, cap to stock and disclose changes. The authenticated cart lives in PostgreSQL. Zustand may cache it. Clear account-specific state at sign-out.
- Centralize pricing, recipe conversion and budget comparison in pure tested functions. Reuse them in UI previews and validate again on the server.
- Use transactions for checkout and cancellation. Keep old receipts stable after product edits. Use soft deletion for referenced catalogue records.
- Never overwrite unrelated files or reset a shared database. Supply migrations, deterministic seeds and actionable errors.
