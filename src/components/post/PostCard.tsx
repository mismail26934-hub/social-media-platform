"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post } from "@/lib/types";
import {
  likePost,
  savePost,
  unlikePost,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppSelector } from "@/store";
import { cn } from "@/lib/utils";
import { CommentModal } from "@/components/modals/CommentModal";
import { LikedByModal } from "@/components/modals/LikedByModal";
import {
  CommentIcon,
  LikeIcon,
  SaveIcon,
  ShareIcon,
} from "@/components/icons/AppIcons";

type PostCardProps = {
  post: Post;
  showDivider?: boolean;
};

export function PostCard({ post, showDivider = true }: PostCardProps) {
  const router = useRouter();
  const token = useAppSelector((s) => s.auth.token);
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const queryClient = useQueryClient();
  useSyncExternalStore(subscribeEngagement, getEngagementVersion, () => 0);

  const [expanded, setExpanded] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionInfo, setActionInfo] = useState<string | null>(null);

  const { liked, saved, likesCount, sharesCount } = readEngagement(post);

  const requireAuth = () => {
    if (!hydrated) return false;
    if (token) return true;
    router.push(`/login?returnTo=${encodeURIComponent(`/posts/${post.id}`)}`);
    return false;
  };

  const likeMutation = useMutation({
    mutationFn: async (shouldUnlike: boolean) => {
      if (shouldUnlike) return unlikePost(post.id);
      return likePost(post.id);
    },
    onMutate: (shouldUnlike) => {
      setActionError(null);
      setActionInfo(null);
      const prev = readEngagement(post);
      writeEngagement(post.id, {
        liked: !shouldUnlike,
        likesCount: shouldUnlike
          ? Math.max(0, prev.likesCount - 1)
          : prev.likesCount + 1,
      });
      return { prev };
    },
    onSuccess: (data) => {
      syncPostEngagement(queryClient, post.id, {
        liked: data.liked,
        likesCount:
          typeof data.likesCount === "number" ? data.likesCount : undefined,
      });
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) {
        writeEngagement(post.id, {
          liked: ctx.prev.liked,
          likesCount: ctx.prev.likesCount,
        });
      }
      setActionError(err instanceof Error ? err.message : "Failed to like");
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (shouldUnsave: boolean) => {
      if (shouldUnsave) return unsavePost(post.id);
      return savePost(post.id);
    },
    onMutate: (shouldUnsave) => {
      setActionError(null);
      setActionInfo(null);
      const prev = readEngagement(post);
      writeEngagement(post.id, { saved: !shouldUnsave });
      return { prev };
    },
    onSuccess: (data) => {
      const nextSaved = !!data.saved;
      syncPostEngagement(queryClient, post.id, { saved: nextSaved });
      setActionInfo(nextSaved ? "Post saved" : "Post unsaved");
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) {
        writeEngagement(post.id, { saved: ctx.prev.saved });
      }
      setActionError(err instanceof Error ? err.message : "Failed to save");
    },
  });

  const shareMutation = useMutation({
    mutationFn: async () => {
      const url = getPostShareUrl(post.id);
      return sharePostLink(
        url,
        post.caption?.slice(0, 80) || "Check out this post on Sociality",
      );
    },
    onMutate: () => {
      setActionError(null);
      setActionInfo(null);
    },
    onSuccess: (result) => {
      if (result === "shared" || result === "copied") {
        syncPostEngagement(queryClient, post.id, {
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

  const caption = post.caption ?? "";
  const shouldTruncate = caption.length > 120;
  const displayCaption =
    shouldTruncate && !expanded ? `${caption.slice(0, 120)}...` : caption;

  return (
    <>
      <article
        data-node-id="41417:9104"
        data-name="Card Post"
        className="flex w-full flex-col gap-2 md:gap-3"
      >
        <div
          data-node-id="41417:9004"
          data-name="Post Container"
          className="flex w-full flex-col gap-2 md:gap-3"
        >
          <div
            data-node-id="41417:9003"
            data-name="Header"
            className="flex w-full items-center gap-2 md:gap-3"
          >
            <Link href={`/u/${post.author.username}`} className="shrink-0">
              <Avatar className="size-11 md:size-16">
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
                className="w-full text-sm font-bold leading-7 tracking-[-0.14px] text-[#fdfdfd] hover:underline md:text-base md:leading-[30px] md:tracking-[-0.32px]"
              >
                {post.author.username}
              </Link>
              <p className="w-full text-xs font-normal leading-4 text-[#a4a7ae] md:text-sm md:leading-7 md:tracking-[-0.28px]">
                {timeAgo(post.createdAt)}
              </p>
            </div>
          </div>

          <Link
            href={`/posts/${post.id}`}
            data-node-id="41416:3"
            data-name="Image"
            className="relative block aspect-square w-full overflow-hidden rounded-lg bg-surface"
          >
            <Image
              src={post.imageUrl}
              alt={caption || "Post image"}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 600px"
            />
          </Link>
        </div>

        <div
          data-node-id="41417:9492"
          className="flex w-full items-center justify-between"
        >
          <div
            data-node-id="41417:9101"
            data-name="Actions"
            className="flex items-center gap-3 md:gap-4"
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
              aria-label={liked ? "Unlike" : "Like"}
            >
              <LikeIcon
                className={cn(
                  "size-6 shrink-0",
                  liked ? "text-[#B41759]" : "text-[#fdfdfd]",
                )}
                fill={liked ? "currentColor" : "none"}
              />
              <span
                role="button"
                tabIndex={0}
                className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold leading-7 tracking-[-0.28px] text-[#fdfdfd] md:text-base md:leading-[30px] md:tracking-[-0.32px]"
                onClick={(e) => {
                  e.stopPropagation();
                  if (likesCount > 0) setLikesOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && likesCount > 0) setLikesOpen(true);
                }}
              >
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
              aria-label="Comments"
            >
              <CommentIcon className="size-6 shrink-0 text-[#fdfdfd]" />
              <span className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold leading-7 tracking-[-0.28px] text-[#fdfdfd] md:text-base md:leading-[30px] md:tracking-[-0.32px]">
                {post.commentsCount ?? 0}
              </span>
            </button>

            <button
              type="button"
              data-name="Shares"
              disabled={shareMutation.isPending}
              onClick={() => shareMutation.mutate()}
              className="flex items-center gap-1.5 text-[#fdfdfd] disabled:opacity-50"
              aria-label="Share"
            >
              <ShareIcon className="size-6 shrink-0" />
              <span className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold leading-7 tracking-[-0.28px] md:text-base md:leading-[30px] md:tracking-[-0.32px]">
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

      {showDivider ? (
        <hr className="w-full border-0 border-t border-[#181d27]" />
      ) : null}

      <CommentModal
        post={post}
        open={commentOpen}
        onOpenChange={setCommentOpen}
      />

      <LikedByModal
        postId={post.id}
        open={likesOpen}
        onOpenChange={setLikesOpen}
      />
    </>
  );
}
