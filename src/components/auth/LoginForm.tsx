"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { login as loginApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { validationMap } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store";
import { setCredentials } from "@/store/authSlice";
import { persistSession } from "@/components/providers/AppProviders";
import { AuthCard } from "@/components/auth/AuthCard";
import { PasswordEyeToggle } from "@/components/auth/PasswordEyeToggle";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const schema = z.object({
  email: z.email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormValues = z.infer<typeof schema>;

type LoginFormProps = {
  variant?: "desktop" | "mobile";
};

export function LoginForm({ variant = "mobile" }: LoginFormProps) {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") ?? "/feed";
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const isDesktop = variant === "desktop";

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (hydrated && token) router.replace(returnTo);
  }, [hydrated, token, router, returnTo]);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const data = await loginApi(values);
      persistSession(data.token, data.user);
      dispatch(setCredentials(data));
      router.replace(returnTo);
    } catch (err) {
      if (err instanceof ApiError) {
        const map = validationMap(err.validation);
        (["email", "password"] as const).forEach((key) => {
          if (map[key]) form.setError(key, { message: map[key] });
        });
        setFormError(err.message);
      } else {
        setFormError("Login failed");
      }
    }
  });

  return (
    <AuthCard title="Welcome Back!" variant={variant}>
      <form onSubmit={onSubmit} className="flex w-full flex-col gap-5">
        <div className="flex flex-col gap-0.5">
          <Label
            htmlFor={`email-${variant}`}
            className="text-sm font-bold leading-7 tracking-[-0.28px] text-white"
          >
            Email
          </Label>
          <Input
            id={`email-${variant}`}
            type="email"
            placeholder="Enter your email"
            aria-invalid={!!form.formState.errors.email}
            className="auth-input"
            {...form.register("email")}
          />
          {form.formState.errors.email ? (
            <p className="text-sm font-medium leading-7 tracking-[-0.42px] text-[#b41759]">
              {form.formState.errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-0.5">
          <Label
            htmlFor={`password-${variant}`}
            className="text-sm font-bold leading-7 tracking-[-0.28px] text-white"
          >
            Password
          </Label>
          <div className="relative">
            <Input
              id={`password-${variant}`}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              aria-invalid={!!form.formState.errors.password}
              className="auth-input pr-11"
              {...form.register("password")}
            />
            <PasswordEyeToggle
              visible={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
            />
          </div>
          {form.formState.errors.password ? (
            <p className="text-sm font-medium leading-7 tracking-[-0.42px] text-[#b41759]">
              {form.formState.errors.password.message}
            </p>
          ) : null}
        </div>

        {formError ? (
          <p className="rounded-xl border border-[#b41759]/40 bg-[#b41759]/10 px-3 py-2 text-sm text-[#b41759]">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col items-center gap-4">
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className={cn(
              "w-full rounded-full bg-[#6936f2] text-base font-bold tracking-[-0.32px] text-[#fdfdfd] hover:bg-[#7f51f9]",
              isDesktop ? "h-12" : "h-11",
            )}
          >
            {form.formState.isSubmitting ? "Logging in..." : "Login"}
          </Button>

          <div
            className={cn(
              "flex items-center justify-center gap-1 whitespace-nowrap",
              isDesktop
                ? "text-base leading-[30px] tracking-[-0.32px]"
                : "text-sm leading-7 tracking-[-0.28px]",
            )}
            data-name="Register Container"
          >
            <span className="font-semibold text-[#fdfdfd]">
              Don&apos;t have an account?
            </span>
            <Link
              href="/register"
              className={cn(
                "font-bold text-[#7f51f9]",
                !isDesktop && "tracking-[-0.14px]",
              )}
            >
              Register
            </Link>
          </div>
        </div>
      </form>
    </AuthCard>
  );
}
