"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createPost } from "@/lib/api/posts";
import { ApiError } from "@/lib/api/client";
import { avatarFallback } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/png,image/jpeg,image/jpg";

function validateImage(file: File): string | null {
  const type = file.type.toLowerCase();
  if (type !== "image/png" && type !== "image/jpeg") {
    return "PNG or JPG only (max. 5mb)";
  }
  if (file.size > MAX_BYTES) {
    return "Image must be 5mb or smaller";
  }
  return null;
}

export function AddPostPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useAppSelector((s) => s.auth.token);
  const user = useAppSelector((s) => s.auth.user);
  const inputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const preview = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    if (!token) router.replace("/login");
  }, [token, router]);

  const mutation = useMutation({
    mutationFn: () => {
      if (!file) throw new Error("Photo is required");
      return createPost({ caption: caption.trim(), image: file });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["my-posts"] });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
      router.push("/feed?posted=1");
    },
    onError: (err) => {
      setFormError(
        err instanceof ApiError ? err.message : "Failed to create post",
      );
    },
  });

  const applyFile = (selected: File | null) => {
    if (!selected) return;
    const error = validateImage(selected);
    if (error) {
      setPhotoError(error);
      return;
    }
    setFile(selected);
    setPhotoError(null);
    setFormError(null);
  };

  const clearImage = () => {
    setFile(null);
    setPhotoError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleShare = () => {
    let hasError = false;
    if (!file) {
      setPhotoError("Photo is required");
      hasError = true;
    }
    if (!caption.trim()) {
      setCaptionError("Caption is required");
      hasError = true;
    } else {
      setCaptionError(null);
    }
    if (hasError) return;
    setFormError(null);
    mutation.mutate();
  };

  if (!token) return null;

  const avatarSrc = user?.avatarUrl ?? undefined;
  const avatarLabel = avatarFallback(user?.name || user?.username);

  return (
    <div
      className="min-h-screen bg-black"
      data-node-id="41423:12731"
      data-name="Page Add Post"
    >
      {/* Desktop AppHeader — Figma After Login */}
      <div className="max-md:hidden">
        <AppHeader />
      </div>

      {/* Mobile header — Figma 41437:11868 */}
      <header
        className="add-post-mobile-header md:hidden"
        data-node-id="41437:11868"
        data-name="Header"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link
            href="/feed"
            className="edit-profile-back"
            aria-label="Back to feed"
          >
            <ArrowLeft className="size-6" strokeWidth={2} />
          </Link>
          <h1 className="truncate text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd]">
            Add Post
          </h1>
        </div>
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={avatarSrc} />
          <AvatarFallback className="text-xs">{avatarLabel}</AvatarFallback>
        </Avatar>
      </header>

      <main className="add-post-shell" data-node-id="41423:12721">
        {/* Desktop title row — Frame 1618873992 */}
        <div
          className="add-post-heading"
          data-node-id="41423:12564"
          data-name="Frame 1618873992"
        >
          <Link
            href="/feed"
            className="edit-profile-back"
            aria-label="Back to feed"
          >
            <ArrowLeft className="size-8" strokeWidth={2} />
          </Link>
          <h1 className="text-2xl font-bold leading-9 text-[#fdfdfd]">
            Add Post
          </h1>
        </div>

        <div className="add-post-form" data-node-id="41423:12720">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            aria-hidden
            onChange={(e) => applyFile(e.target.files?.[0] ?? null)}
          />

          <div className="add-post-field" data-node-id="41423:12717">
            <Label className="edit-profile-label">Photo</Label>

            {preview ? (
              <div
                className={cn(
                  "add-post-upload add-post-upload--filled",
                  photoError && "add-post-upload--error",
                )}
                data-name="File Upload"
              >
                <div className="add-post-preview">
                  <Image
                    src={preview}
                    alt="Selected photo"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <div className="add-post-image-actions">
                  <button
                    type="button"
                    className="add-post-image-btn"
                    onClick={() => inputRef.current?.click()}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/add-post/change-image.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="add-post-icon"
                    />
                    Change Image
                  </button>
                  <button
                    type="button"
                    className="add-post-image-btn add-post-image-btn--danger"
                    onClick={clearImage}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/add-post/delete-image.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="add-post-icon"
                    />
                    Delete Image
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className={cn(
                  "add-post-upload",
                  photoError && "add-post-upload--error",
                  dragging && "add-post-upload--dragging",
                )}
                data-name="File Upload"
                onClick={() => inputRef.current?.click()}
                onDragEnter={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  applyFile(e.dataTransfer.files?.[0] ?? null);
                }}
              >
                <span className="add-post-upload-icon" aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/add-post/upload-cloud.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="add-post-icon"
                  />
                </span>
                <span className="add-post-upload-copy">
                  <span className="add-post-upload-action">
                    <span className="add-post-upload-link">Click to upload</span>
                    <span className="add-post-upload-muted">
                      or drag and drop
                    </span>
                  </span>
                  <span className="add-post-upload-muted">
                    PNG or JPG (max. 5mb)
                  </span>
                </span>
              </button>
            )}

            {photoError ? (
              <p className="edit-profile-helper">{photoError}</p>
            ) : null}
          </div>

          <div className="add-post-field" data-name="Texarea">
            <Label htmlFor="caption" className="edit-profile-label">
              Caption
            </Label>
            <Textarea
              id="caption"
              value={caption}
              onChange={(e) => {
                setCaption(e.target.value);
                if (captionError) setCaptionError(null);
              }}
              placeholder="Create your caption"
              className="add-post-caption"
              aria-invalid={!!captionError}
            />
            {captionError ? (
              <p className="edit-profile-helper">{captionError}</p>
            ) : null}
          </div>

          {formError ? (
            <p className="w-full text-sm font-medium tracking-[-0.42px] text-[#b41759]">
              {formError}
            </p>
          ) : null}

          <Button
            type="button"
            disabled={mutation.isPending}
            className="add-post-share-btn"
            data-node-id="41423:12718"
            onClick={handleShare}
          >
            {mutation.isPending ? "Sharing..." : "Share"}
          </Button>
        </div>
      </main>
    </div>
  );
}
