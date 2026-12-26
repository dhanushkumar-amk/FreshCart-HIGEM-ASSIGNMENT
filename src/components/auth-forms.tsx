"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { Leaf, ArrowRight, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";

export function AuthForm({
  mode,
}: {
  mode: "login" | "register" | "forgot-password" | "reset-password";
}) {
  const router = useRouter(),
    params = useSearchParams();
  const schema = z.object({
    name:
      mode === "register"
        ? z.string().min(2, "Enter at least two characters")
        : z.string().optional(),
    email:
      mode === "reset-password"
        ? z.string().optional()
        : z.email("Enter a valid email"),
    password:
      mode === "forgot-password"
        ? z.string().optional()
        : z
            .string()
            .min(
              mode === "login" ? 1 : 12,
              mode === "login"
                ? "Enter your password"
                : "Use at least 12 characters",
            ),
  });
  type Fields = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({ resolver: zodResolver(schema) });
  const [message, setMessage] = useState("");
  const registered = mode === "login" && params.get("registered") === "1";

  const copy = {
    login: {
      title: "Sign in to FreshCart",
      desc: "Access your saved addresses, recipes, and order history.",
    },
    register: {
      title: "Create your account",
      desc: "Start planning recipes and tracking your grocery budget.",
    },
    "forgot-password": {
      title: "Forgot your password?",
      desc: "Enter your email and we will generate a reset link.",
    },
    "reset-password": {
      title: "Choose a new password",
      desc: "Use at least 12 characters for your account password.",
    },
  }[mode];

  async function submit(values: Fields) {
    setMessage("");
    try {
      if (mode === "login") {
        const result = await signIn("credentials", {
          email: values.email,
          password: values.password,
          redirect: false,
        });
        if (result?.error)
          throw new Error(
            "Sign-in failed. Check your email, password and database setup.",
          );
        const callback = params.get("callbackUrl");
        router.push(
          callback?.startsWith("/") && !callback.startsWith("//")
            ? callback
            : "/account",
        );
        router.refresh();
      } else if (mode === "register") {
        await api("register", "POST", {
          name: values.name,
          email: values.email,
          password: values.password,
        });
        router.push("/login?registered=1");
      } else {
        const data = await api<{ message: string }>(
          mode,
          "POST",
          mode === "forgot-password"
            ? { email: values.email }
            : { token: params.get("token"), password: values.password },
        );
        setMessage(data.message);
      }
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  return (
    <div
      id="content"
      className="container flex min-h-[calc(100vh-14rem)] items-center justify-center py-12"
    >
      <Card className="w-full max-w-md border-border bg-white shadow-sm">
        <CardHeader className="space-y-2 pb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 grid place-items-center mb-1">
            <Leaf size={20} />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
            {copy.title}
          </CardTitle>
          <CardDescription className="text-sm text-slate-500">
            {copy.desc}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {registered && (
            <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <AlertDescription>
                Account created. Sign in below to continue.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
            {mode === "register" && (
              <div className="space-y-1.5">
                <Label htmlFor="auth-name">Your name</Label>
                <Input
                  id="auth-name"
                  placeholder="Aarav Sharma"
                  {...register("name")}
                  autoComplete="name"
                />
                {errors.name && (
                  <p role="alert" className="text-xs font-medium text-red-600 m-0">
                    {errors.name.message}
                  </p>
                )}
              </div>
            )}

            {mode !== "reset-password" && (
              <div className="space-y-1.5">
                <Label htmlFor="auth-email">Email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  autoComplete="email"
                />
                {errors.email && (
                  <p role="alert" className="text-xs font-medium text-red-600 m-0">
                    {errors.email.message}
                  </p>
                )}
              </div>
            )}

            {mode !== "forgot-password" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="auth-password">Password</Label>
                  {mode === "login" && (
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <Input
                  id="auth-password"
                  type="password"
                  placeholder={mode === "login" ? "Enter your password" : "Minimum 12 characters"}
                  {...register("password")}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                />
                {errors.password && (
                  <p role="alert" className="text-xs font-medium text-red-600 m-0">
                    {errors.password.message}
                  </p>
                )}
              </div>
            )}

            <Button className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                "Please wait…"
              ) : mode === "login" ? (
                <>
                  Sign in <ArrowRight size={16} />
                </>
              ) : mode === "register" ? (
                <>
                  Create account <ArrowRight size={16} />
                </>
              ) : mode === "forgot-password" ? (
                "Send reset link"
              ) : (
                "Reset password"
              )}
            </Button>

            {message ? (
              <Alert variant="destructive" role="status" className="py-2.5">
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            ) : (
              <p role="status" className="sr-only" />
            )}
          </form>
        </CardContent>

        <Separator />

        <CardFooter className="pt-4 justify-center text-sm text-slate-600">
          {mode === "login" ? (
            <span>
              New to FreshCart?{" "}
              <Link
                href="/register"
                className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                Create an account
              </Link>
            </span>
          ) : (
            <Link
              href="/login"
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Back to sign in
            </Link>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
