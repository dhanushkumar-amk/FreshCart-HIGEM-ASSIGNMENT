# Local setup and Vercel

These commands are the required interface after code generation. Use a Node LTS version supported by the chosen Next.js version.

1. Copy .env.example to .env. Use a dedicated Neon development database. Configure pooled runtime and direct migration URLs in the selected Prisma version. Generate AUTH_SECRET with openssl rand -base64 32.
2. Set temporary private seed credentials for the first admin. Supply optional SMTP settings for password reset and Cloudinary for uploads. Keep local artwork available without Cloudinary.
3. Run npm ci, npm run db:generate, npm run db:deploy and npm run db:seed. The deploy script applies committed migrations. During initial development create migrations with npm run db:migrate. Remove bootstrap credentials after seeding.
4. Run npm run dev and visit http://localhost:3000. Register a fictional customer. Complete TESTING.md.
5. When ready to publish, import the repository into Vercel. Set the app URL and secrets separately per environment. Use a separate demo database. Keep PAYMENT_MODE=dodo_simulation. Run migrations and seed once against the intended database from a trusted terminal. Never seed during every build.
6. Ensure Prisma generation runs before next build. Verify sign-in, images, simulated checkout, invoice and admin access on the deployed URL. Keep the classroom deployment private where possible. If a release fails, revert the deployment and inspect migration compatibility before changing data.
