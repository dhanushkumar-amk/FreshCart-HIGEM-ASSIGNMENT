import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { verify } from "@node-rs/argon2";
import { z } from "zod";
import { db, configured } from "./db";
import { throttle } from "./security";
export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(raw, request) {
        if (!configured) return null;
        const parsed = z
          .object({
            email: z.email().transform((s) => s.toLowerCase().trim()),
            password: z.string().min(1).max(200),
          })
          .safeParse(raw);
        if (!parsed.success) return null;
        throttle(`login:${parsed.data.email}`);
        throttle(
          `login-ip:${request.headers.get("x-forwarded-for") ?? "local"}`,
          30,
        );
        const user = await db.user.findUnique({
          where: { email: parsed.data.email },
        });
        if (!user || !(await verify(user.passwordHash, parsed.data.password)))
          return null;
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
