"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { register as registerApi } from "@/lib/api/auth";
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

const schema = z
  .object({
    name: z.string().min(1, "Name is required"),
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.email("Valid email required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

type RegisterFormProps = {
  variant?: "desktop" | "mobile";
};

export function RegisterForm({ variant = "mobile" }: RegisterFormProps) {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (hydrated && token) router.replace("/feed");
  }, [hydrated, token, router]);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const data = await registerApi({
        name: values.name,
        username: values.username,
        email: values.email,
        password: values.password,
      });
      persistSession(data.token, data.user);
      dispatch(setCredentials(data));
      router.replace("/feed");
    } catch (err) {
      if (err instanceof ApiError) {
        const map = validationMap(err.validation);
        (["name", "username", "email", "password"] as const).forEach((key) => {
          if (map[key]) form.setError(key, { message: map[key] });
        });
        setFormError(err.message);
      } else {
        setFormError("Registration failed");
      }
    }
  });

  return (
    <AuthCard title="Register" variant={variant}>
      <form onSubmit={onSubmit} className="flex w-full flex-col gap-5">
        {(
          [
            ["name", "Name", "Enter your name", "text"],
            ["username", "Username", "Enter your username", "text"],
            ["email", "Email", "Enter your email", "email"],
          ] as const
        ).map(([field, label, placeholder, type]) => (
          <div key={field} className="space-y-0.5">
            <Label
              htmlFor={`${field}-${variant}`}
              className="text-sm font-bold tracking-[-0.28px] text-white"
            >
              {label}
            </Label>
            <Input
              id={`${field}-${variant}`}
              type={type}
              placeholder={placeholder}
              aria-invalid={!!form.formState.errors[field]}
              className="auth-input"
              {...form.register(field)}
            />
            {form.formState.errors[field] ? (
              <p className="text-sm text-destructive">
                {form.formState.errors[field]?.message}
              </p>
            ) : null}
          </div>
        ))}

        <div className="space-y-0.5">
          <Label
            htmlFor={`password-${variant}`}
            className="text-sm font-bold tracking-[-0.28px] text-white"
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
            <p className="text-sm text-destructive">
              {form.formState.errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-0.5">
          <Label
            htmlFor={`confirmPassword-${variant}`}
            className="text-sm font-bold tracking-[-0.28px] text-white"
          >
            Confirm Password
          </Label>
          <div className="relative">
            <Input
              id={`confirmPassword-${variant}`}
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Enter your confirm password"
              aria-invalid={!!form.formState.errors.confirmPassword}
              className="auth-input pr-11"
              {...form.register("confirmPassword")}
            />
            <PasswordEyeToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((v) => !v)}
            />
          </div>
          {form.formState.errors.confirmPassword ? (
            <p className="text-sm text-destructive">
              {form.formState.errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        {formError ? (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col items-center gap-4">
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="h-11 w-full rounded-full bg-brand text-base font-bold tracking-[-0.32px] text-white hover:bg-brand/90 md:h-12"
          >
            {form.formState.isSubmitting ? "Submitting..." : "Submit"}
          </Button>

          <p className="text-sm leading-7 text-foreground md:text-base md:leading-8">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold tracking-[-0.14px] text-brand-soft md:tracking-normal"
            >
              Log in
            </Link>
          </p>
        </div>
      </form>
    </AuthCard>
  );
}
