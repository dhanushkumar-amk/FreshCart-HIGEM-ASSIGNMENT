# FreshCart coding instructions

Read README.md and follow START_HERE.md. PRD.md defines scope. PAYMENTS.md governs every checkout path. PLAN.md defines build order. Update PROGRESS.md after each phase. Keep generated app files in this root.

Use Next.js App Router, strict TypeScript, Tailwind, shadcn/ui, Lucide, Auth.js, Neon PostgreSQL, Prisma, Zod, React Hook Form, Zustand and Recharts. Use Cloudinary for optional admin uploads. Use CSS transitions or Motion sparingly. Choose mutually compatible versions and commit package-lock.json.

Organize src/app into (store), admin and api. Keep src/components for UI, src/lib for shared utilities, src/server for auth, database and domain services, prisma for migrations and seed, public/products for local images and tests for unit and browser coverage. Route handlers and Server Components share services. Never call internal HTTP endpoints from a Server Component just to read data.

Implement complete flows. No dead buttons, fabricated analytics, hardcoded admin bypasses or untracked TODOs. The explicitly labelled payment simulator and fictional seed data are intentional. Document actual npm scripts in README after generation.
