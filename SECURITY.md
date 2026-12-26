# Security checklist

- Hash passwords with Argon2id. Use secure HTTP-only session cookies, SameSite protection and HTTPS on deployment. Check origin on state-changing cookie requests. Keep Auth.js protections enabled.
- Authorize every resource server-side by user ID. Recheck admin role in the database. Ignore client role, amount, discount, stock and payment status claims.
- Throttle login, register and reset by account and IP. Use generic reset replies. Store only hashed random one-time tokens expiring in 15 minutes. Deliver via configured mail transport. In local development only, allow a terminal preview. Disable preview on deployed builds.
- Validate positive integer quantities and size limits, normalize email and reject unknown mutation fields. Use Prisma parameterized operations. Hide stack traces from clients.
- Limit admin uploads to verified JPEG, PNG or WebP up to 2 MB. Keep Cloudinary secrets server-side. Reject remote arbitrary URLs and uploaded SVG.
- Ignore .env and .env.* except .env.example. Avoid logging passwords, tokens or addresses. Use fake data. Never commit demo credentials or expose a public admin signup.
- Enforce simulation-only mode on the server even on Vercel. Disable real payment paths entirely.
