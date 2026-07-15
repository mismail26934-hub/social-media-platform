"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { AppHeader, MobileNav } from "@/components/layout/AppHeader";
import {
  CommentIcon,
  LikeIcon,
  SaveIcon,
  ShareIcon,
} from "@/components/icons/AppIcons";
import { CommentModal } from "@/components/modals/CommentModal";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  deletePost,
  getPost,
  likePost,
  unlikePost,
  savePost,
  unsavePost,
} from "@/lib/api/posts";
import { getPostShareUrl, sharePostLink } from "@/lib/share";
import {
  getEngagementVersion,
  readEngagement,
  subscribeEngagement,
  syncPostEngagement,
  writeEngagement,
} from "@/lib/post-engagement";
import { timeAgo, avatarFallback } from "@/lib/format";
import { useAppSelector } from "@/store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type PostDetailPageProps = {
  postId: number;
};

export function PostDetailPage({ postId }: PostDetailPageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = useAppSelector((s) => s.auth.token);
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const authUser = useAppSelector((s) => s.auth.user);
  useSyncExternalStore(subscribeEngagement, getEngagementVersion, () => 0);
  const [commentOpen, setCommentOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionInfo, setActionInfo] = useState<string | null>(null);

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ["post", postId],
    queryFn: () => getPost(postId),
  });

  const engagement = post
    ? readEngagement(post)
    : { liked: false, saved: false, likesCount: 0, sharesCount: 0 };
  const { liked, saved, likesCount, sharesCount } = engagement;

  const isOwner = authUser?.id === post?.author.id;

  const requireAuth = () => {
    if (!hydrated) return false;
    if (token) return true;
    router.push(`/login?returnTo=${encodeURIComponent(`/posts/${postId}`)}`);
    return false;
  };

  const deleteMutation = useMutation({
    mutationFn: () => deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      router.push("/feed");
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (shouldUnlike: boolean) => {
      if (shouldUnlike) return unlikePost(postId);
      return likePost(postId);
    },
    onMutate: (shouldUnlike) => {
      setActionError(null);
      setActionInfo(null);
      const prev = post
        ? readEngagement(post)
        : { liked: false, likesCount: 0, saved: false, sharesCount: 0 };
      writeEngagement(postId, {
        liked: !shouldUnlike,
        likesCount: shouldUnlike
          ? Math.max(0, prev.likesCount - 1)
          : prev.likesCount + 1,
      });
      return { prev };
    },
    onSuccess: (data) => {
      syncPostEngagement(queryClient, postId, {
        liked: data.liked,
        likesCount:
          typeof data.likesCount === "number" ? data.likesCount : undefined,
      });
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) {
        writeEngagement(postId, {
          liked: ctx.prev.liked,
          likesCount: ctx.prev.likesCount,
        });
      }
      setActionError(err instanceof Error ? err.message : "Failed to like");
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (shouldUnsave: boolean) => {
      if (shouldUnsave) return unsavePost(postId);
      return savePost(postId);
    },
    onMutate: (shouldUnsave) => {
      setActionError(null);
      setActionInfo(null);
      const prev = post
        ? readEngagement(post)
        : { liked: false, likesCount: 0, saved: false, sharesCount: 0 };
      writeEngagement(postId, { saved: !shouldUnsave });
      return { prev };
    },
    onSuccess: (data) => {
      const nextSaved = !!data.saved;
      syncPostEngagement(queryClient, postId, { saved: nextSaved });
      setActionInfo(nextSaved ? "Post saved" : "Post unsaved");
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) {
        writeEngagement(postId, { saved: ctx.prev.saved });
      }
      setActionError(err instanceof Error ? err.message : "Failed to save");
    },
  });

  const shareMutation = useMutation({
    mutationFn: async () => {
      const url = getPostShareUrl(postId);
      return sharePostLink(
        url,
        post?.caption?.slice(0, 80) || "Check out this post on Sociality",
      );
    },
    onMutate: () => {
      setActionError(null);
      setActionInfo(null);
    },
    onSuccess: (result) => {
      if (result === "shared" || result === "copied") {
        syncPostEngagement(queryClient, postId, {
          sharesCount: sharesCount + 1,
        });
        setActionInfo(
          result === "copied" ? "Link copied to clipboard" : "Post shared",
        );
      }
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : "Failed to share");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <AppHeader />
        <main className="post-feed">
          <Skeleton className="aspect-square w-full rounded-lg" />
        </main>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="min-h-screen bg-black">
        <AppHeader />
        <main className="post-feed py-16 text-center">
          <p className="font-bold">Post not found</p>
          <Button asChild className="mt-4 rounded-full bg-brand">
            <Link href="/feed">Back to feed</Link>
          </Button>
        </main>
      </div>
    );
  }

  const caption = post.caption ?? "";
  const shouldTruncate = caption.length > 120;
  const displayCaption =
    shouldTruncate && !expanded ? `${caption.slice(0, 120)}...` : caption;

  return (
    <div className="min-h-screen bg-black">
      <AppHeader />

      <main className="post-feed">
        {/* Card Post — Figma 41417:9104 */}
        <article
          data-node-id="41417:9104"
          data-name="Card Post"
          className="flex w-full flex-col gap-3"
        >
          {/* Post Container — Figma 41417:9004 */}
          <div
            data-node-id="41417:9004"
            data-name="Post Container"
            className="flex w-full flex-col gap-3"
          >
            {/* Header — Figma 41417:9003 */}
            <div
              data-node-id="41417:9003"
              data-name="Header"
              className="flex w-full items-center justify-between gap-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Link
                  href={`/u/${post.author.username}`}
                  className="shrink-0"
                >
                  <Avatar className="size-16">
                    <AvatarImage src={post.author.avatarUrl ?? undefined} />
                    <AvatarFallback>
                      {avatarFallback(post.author.name)}
                    </AvatarFallback>
                  </Avatar>
                </Link>
                <div
                  data-node-id="41417:9002"
                  data-name="User Info"
                  className="flex min-w-0 flex-1 flex-col items-start"
                >
                  <Link
                    href={`/u/${post.author.username}`}
                    className="w-full text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd] hover:underline"
                  >
                    {post.author.username}
                  </Link>
                  <p className="w-full text-sm font-normal leading-7 tracking-[-0.28px] text-[#a4a7ae]">
                    {timeAgo(post.createdAt)}
                  </p>
                </div>
              </div>

              {isOwner && token ? (
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 rounded-full border-destructive/50 text-destructive"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate()}
                >
                  <Trash2 className="size-5" />
                </Button>
              ) : null}
            </div>

            {/* Image — Figma 41416:3 */}
            <div
              data-node-id="41416:3"
              data-name="Image"
              className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface"
            >
              <Image
                src={post.imageUrl}
                alt={caption || "Post image"}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 600px"
                priority
              />
            </div>
          </div>

          {/* Actions — Figma 41417:9492 / 41417:9101 */}
          <div
            data-node-id="41417:9492"
            className="flex w-full items-center justify-between"
          >
            <div
              data-node-id="41417:9101"
              data-name="Actions"
              className="flex items-center gap-4"
            >
              <button
                type="button"
                data-name="Likes"
                disabled={likeMutation.isPending}
                onClick={() => {
                  if (!requireAuth()) return;
                  likeMutation.mutate(liked);
                }}
                className="flex items-center gap-1.5 disabled:opacity-50"
              >
                <LikeIcon
                  className={cn(
                    "size-6 shrink-0",
                    liked ? "text-[#B41759]" : "text-[#fdfdfd]",
                  )}
                  fill={liked ? "currentColor" : "none"}
                />
                <span className="overflow-hidden text-ellipsis whitespace-nowrap text-base font-semibold leading-[30px] tracking-[-0.32px] text-[#fdfdfd]">
                  {likesCount}
                </span>
              </button>

              <button
                type="button"
                data-name="Comments"
                onClick={() => {
                  if (!requireAuth()) return;
                  setCommentOpen(true);
                }}
                className="flex items-center gap-1.5"
              >
                <CommentIcon className="size-6 shrink-0 text-[#fdfdfd]" />
                <span className="overflow-hidden text-ellipsis whitespace-nowrap text-base font-semibold leading-[30px] tracking-[-0.32px] text-[#fdfdfd]">
                  {post.commentsCount ?? 0}
                </span>
              </button>

              <button
                type="button"
                data-name="Shares"
                disabled={shareMutation.isPending}
                onClick={() => shareMutation.mutate()}
                className="flex items-center gap-1.5 text-[#fdfdfd] disabled:opacity-50"
              >
                <ShareIcon className="size-6 shrink-0" />
                <span className="overflow-hidden text-ellipsis whitespace-nowrap text-base font-semibold leading-[30px] tracking-[-0.32px]">
                  {sharesCount}
                </span>
              </button>
            </div>

            <button
              type="button"
              data-name={saved ? "Saved" : "Save"}
              disabled={saveMutation.isPending}
              onClick={() => {
                if (!requireAuth()) return;
                saveMutation.mutate(saved);
              }}
              className="shrink-0 disabled:opacity-50"
              aria-label={saved ? "Unsave post" : "Save post"}
            >
              <SaveIcon
                className={cn(
                  "size-6",
                  saved ? "text-brand-soft" : "text-[#fdfdfd]",
                )}
                fill={saved ? "currentColor" : "none"}
              />
            </button>
          </div>

          {actionError ? (
            <p className="text-sm text-destructive">{actionError}</p>
          ) : null}
          {actionInfo ? (
            <p className="text-sm text-brand-soft">{actionInfo}</p>
          ) : null}

          {/* Post Content — Figma 41417:9042 */}
          {caption ? (
            <div
              data-node-id="41417:9042"
              data-name="Post Content"
              className="flex w-full flex-col items-start gap-1 leading-[30px] tracking-[-0.32px]"
            >
              <Link
                href={`/u/${post.author.username}`}
                className="w-full text-base font-bold text-[#fdfdfd] hover:underline"
              >
                {post.author.username}
              </Link>
              <p className="w-full overflow-hidden text-ellipsis text-base font-normal text-[#fdfdfd]">
                {displayCaption}
              </p>
              {shouldTruncate && !expanded ? (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="w-full overflow-hidden text-left text-ellipsis text-base font-semibold text-brand-soft"
                >
                  Show More
                </button>
              ) : null}
            </div>
          ) : null}
        </article>
      </main>

      <CommentModal post={post} open={commentOpen} onOpenChange={setCommentOpen} />

      {token ? <MobileNav active="home" /> : null}
    </div>
  );
}
