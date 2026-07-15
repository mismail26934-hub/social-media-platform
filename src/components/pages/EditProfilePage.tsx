"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { getMe, updateMe } from "@/lib/api/users";
import { ApiError } from "@/lib/api/client";
import { validationMap, avatarFallback } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store";
import { setUser } from "@/store/authSlice";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Valid email required")),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(/^[0-9+\-\s()]{8,20}$/, "Enter a valid phone number"),
  bio: z
    .string()
    .trim()
    .min(1, "Bio is required")
    .max(300, "Bio must be at most 300 characters"),
});

type FormValues = z.infer<typeof schema>;

export function EditProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const token = useAppSelector((s) => s.auth.token);
  const authUser = useAppSelector((s) => s.auth.user);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: me, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    enabled: !!token,
  });

  const user = me ?? authUser;

  const avatarPreview = useMemo(() => {
    if (!avatarFile) return null;
    return URL.createObjectURL(avatarFile);
  }, [avatarFile]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      username: "",
      email: "",
      phone: "",
      bio: "",
    },
  });

  useEffect(() => {
    if (!token) router.replace("/login");
  }, [token, router]);

  useEffect(() => {
    if (!user) return;
    form.reset({
      name: user.name ?? "",
      username: user.username ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
      bio: user.bio ?? "",
    });
  }, [
    user?.id,
    user?.name,
    user?.username,
    user?.email,
    user?.phone,
    user?.bio,
    form,
  ]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      updateMe({
        name: values.name,
        username: values.username,
        email: values.email,
        phone: values.phone,
        bio: values.bio,
        avatar: avatarFile ?? undefined,
      }),
    onSuccess: (updated) => {
      dispatch(setUser(updated));
      queryClient.invalidateQueries({ queryKey: ["me"] });
      router.push("/me?updated=1");
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        const map = validationMap(err.validation);
        Object.entries(map).forEach(([key, message]) => {
          if (key in form.getValues()) {
            form.setError(key as keyof FormValues, { message });
          }
        });
        setFormError(err.message);
      } else {
        setFormError("Failed to update profile");
      }
    },
  });

  if (!token) return null;

  const avatarSrc = avatarPreview ?? user?.avatarUrl ?? undefined;
  const avatarLabel = avatarFallback(user?.name || user?.username);

  return (
    <div className="min-h-screen bg-black" data-node-id="41437:11736" data-name="Edit Profile">
      {/* Desktop header */}
      <div className="hidden md:block">
        <AppHeader />
      </div>

      {/* Mobile header — Figma 41437:11737 */}
      <header
        className="edit-profile-mobile-header"
        data-node-id="41437:11737"
        data-name="Header"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link
            href="/me"
            className="edit-profile-back"
            aria-label="Back to profile"
          >
            <ArrowLeft className="size-6" strokeWidth={2} />
          </Link>
          <h1 className="truncate text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd]">
            Edit Profile
          </h1>
        </div>
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={avatarSrc} />
          <AvatarFallback className="text-xs">{avatarLabel}</AvatarFallback>
        </Avatar>
      </header>

      <main
        className="edit-profile-shell"
        data-node-id="41437:11749"
        data-name="Frame 1618874006"
      >
        {/* Desktop heading — kept for md+ layout */}
        <div
          className="edit-profile-heading hidden md:flex"
          data-node-id="41420:11020"
          data-name="Frame 1618873992"
        >
          <Link
            href="/me"
            className="edit-profile-back"
            aria-label="Back to profile"
          >
            <ArrowLeft className="size-8" strokeWidth={2} />
          </Link>
          <h1
            className="text-2xl font-bold leading-9 text-foreground"
            data-node-id="41420:11022"
          >
            Edit Profile
          </h1>
        </div>

        {isLoading || !user ? (
          <div className="edit-profile-loading">Loading profile...</div>
        ) : (
          <form
            onSubmit={form.handleSubmit((values) => {
              setFormError(null);
              mutation.mutate(values);
            })}
            className="edit-profile-body"
            data-node-id="41437:11750"
          >
            <div
              className="edit-profile-avatar-col"
              data-node-id="41437:11751"
            >
              <Avatar className="edit-profile-avatar">
                <AvatarImage src={avatarSrc} />
                <AvatarFallback className="text-2xl">
                  {avatarLabel}
                </AvatarFallback>
              </Avatar>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                aria-hidden
                onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
              />
              <Button
                type="button"
                variant="outline"
                className="edit-profile-photo-btn"
                data-node-id="41437:11752"
                onClick={() => photoInputRef.current?.click()}
              >
                Change Photo
              </Button>
            </div>

            <div
              className="edit-profile-form"
              data-node-id="41437:11753"
            >
              <Field
                id="name"
                label="Name"
                error={form.formState.errors.name?.message}
              >
                <Input
                  id="name"
                  className="auth-input"
                  aria-invalid={!!form.formState.errors.name}
                  {...form.register("name")}
                />
              </Field>

              <Field
                id="username"
                label="Username"
                error={form.formState.errors.username?.message}
              >
                <Input
                  id="username"
                  className="auth-input"
                  aria-invalid={!!form.formState.errors.username}
                  {...form.register("username")}
                />
              </Field>

              <Field
                id="email"
                label="Email"
                error={form.formState.errors.email?.message}
              >
                <Input
                  id="email"
                  type="email"
                  className="auth-input"
                  aria-invalid={!!form.formState.errors.email}
                  {...form.register("email")}
                />
              </Field>

              <Field
                id="phone"
                label="Number Phone"
                error={form.formState.errors.phone?.message}
              >
                <Input
                  id="phone"
                  type="tel"
                  className="auth-input"
                  aria-invalid={!!form.formState.errors.phone}
                  {...form.register("phone")}
                />
              </Field>

              <Field
                id="bio"
                label="Bio"
                error={form.formState.errors.bio?.message}
              >
                <Textarea
                  id="bio"
                  placeholder="Create your bio"
                  className="auth-textarea"
                  aria-invalid={!!form.formState.errors.bio}
                  {...form.register("bio")}
                />
              </Field>

              {formError ? (
                <p className="text-sm text-[#b41759]">{formError}</p>
              ) : null}

              <Button
                type="submit"
                disabled={mutation.isPending}
                className="edit-profile-save-btn"
                data-node-id="41437:11759"
              >
                {mutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </main>

      {/* Edit Profile mobile (Figma 41437:11736) has no bottom nav */}
    </div>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="edit-profile-field" data-name="InputField">
      <Label htmlFor={id} className="edit-profile-label">
        {label}
      </Label>
      {children}
      {error ? <p className="edit-profile-helper">{error}</p> : null}
    </div>
  );
}
