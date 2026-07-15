"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import type { Post } from "@/lib/types";
import {
  addComment,
  deleteComment,
  getComments,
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
import { ApiError } from "@/lib/api/client";
import {
  Dialog,
  DialogClose,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  CloseIcon,
  CommentIcon,
  EmojiIcon,
  LikeIcon,
  MoreIcon,
  SaveIcon,
  ShareIcon,
} from "@/components/icons/AppIcons";
import { cn } from "@/lib/utils";
import { Dialog as DialogPrimitive } from "radix-ui";

const EMOJIS = [
  "😀",
  "😅",
  "🥰",
  "😇",
  "🙂",
  "😋",
  "🤪",
  "🤐",
  "😏",
  "🤗",
  "😪",
  "🙄",
  "🤫",
  "😴",
  "🥵",
  "😫",
  "😭",
  "😱",
];

type CommentModalProps = {
  post: Post;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CommentModal({ post, open, onOpenChange }: CommentModalProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const queryClient = useQueryClient();
  useSyncExternalStore(subscribeEngagement, getEngagementVersion, () => 0);

  const { liked, saved, likesCount, sharesCount } = readEngagement(post);
  const canPost = content.trim().length > 0;

  const { data, isLoading } = useQuery({
    queryKey: ["comments", post.id],
    queryFn: () => getComments(post.id),
    enabled: open,
  });

  const comments = data?.items ?? [];

  const commentMutation = useMutation({
    mutationFn: () => addComment(post.id, content.trim()),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["comments", post.id] });
    },
    onSuccess: () => {
      setContent("");
      setError(null);
      setShowEmoji(false);
      queryClient.invalidateQueries({ queryKey: ["comments", post.id] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["post", post.id] });
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Failed to add comment");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (commentId: number) => deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", post.id] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["post", post.id] });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (shouldUnlike: boolean) => {
      if (shouldUnlike) return unlikePost(post.id);
      return likePost(post.id);
    },
    onMutate: (shouldUnlike) => {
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
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        writeEngagement(post.id, {
          liked: ctx.prev.liked,
          likesCount: ctx.prev.likesCount,
        });
      }
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (shouldUnsave: boolean) => {
      if (shouldUnsave) return unsavePost(post.id);
      return savePost(post.id);
    },
    onMutate: (shouldUnsave) => {
      const prev = readEngagement(post);
      writeEngagement(post.id, { saved: !shouldUnsave });
      return { prev };
    },
    onSuccess: (data) => {
      syncPostEngagement(queryClient, post.id, { saved: !!data.saved });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        writeEngagement(post.id, { saved: ctx.prev.saved });
      }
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
    onSuccess: (result) => {
      if (result === "shared" || result === "copied") {
        syncPostEngagement(queryClient, post.id, {
          sharesCount: sharesCount + 1,
        });
      }
    },
  });

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setContent("");
      setError(null);
      setShowEmoji(false);
    }
  };

  const insertEmoji = (emoji: string) => {
    setContent((prev) => prev + emoji);
  };

  const commentComposer = (
    <div
      data-node-id="41447:6786"
      className="relative flex w-full shrink-0 items-start gap-2"
    >
      {showEmoji ? (
        <div
          data-node-id="41447:6776"
          data-name="Emoji"
          className="absolute bottom-[calc(100%+8px)] left-0 z-10 flex items-center justify-center overflow-hidden rounded-xl border border-[#181d27] bg-[#0a0d12] p-4"
        >
          <div className="grid grid-cols-6 gap-x-1 gap-y-0 text-2xl leading-10 text-[#667085]">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="flex size-10 items-center justify-center transition hover:scale-110"
                onClick={() => insertEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <button
        type="button"
        data-name="Emoji"
        aria-label="Select emoji"
        aria-expanded={showEmoji}
        onClick={() => setShowEmoji((v) => !v)}
        className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#181d27] p-4 text-[#fdfdfd] transition hover:bg-white/5"
      >
        <EmojiIcon className="size-6 shrink-0" />
      </button>

      <div
        data-name="InputField"
        data-node-id="41419:6579"
        className="flex min-w-0 flex-1 flex-col items-start gap-0.5"
      >
        <div
          data-name="Input Container"
          data-node-id="41419:6581"
          className="flex h-12 w-full items-center gap-2 rounded-xl border border-[#181d27] bg-[#0a0d12] px-4 py-2 text-sm leading-7 md:text-base md:leading-[30px]"
        >
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && canPost && !commentMutation.isPending) {
                e.preventDefault();
                commentMutation.mutate();
              }
            }}
            placeholder="Add Comment"
            className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[#fdfdfd] outline-none placeholder:text-[#535862] md:text-base"
          />
          <button
            type="button"
            disabled={!canPost || commentMutation.isPending}
            onClick={() => commentMutation.mutate()}
            className={cn(
              "shrink-0 text-right font-bold tracking-[-0.14px] disabled:opacity-100 md:tracking-[-0.32px]",
              canPost ? "text-brand-soft" : "text-[#535862]",
            )}
          >
            {commentMutation.isPending ? "..." : "Post"}
          </button>
        </div>
      </div>
    </div>
  );

  const actionsRow = (
    <div
      data-node-id="41419:6541"
      data-name="Actions Row"
      className="flex w-full items-center justify-between"
    >
      <div
        data-node-id="41419:6542"
        data-name="Actions"
        className="flex items-center gap-4"
      >
        <button
          type="button"
          data-name="Likes"
          disabled={likeMutation.isPending}
          onClick={() => likeMutation.mutate(liked)}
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
          <span className="overflow-hidden text-ellipsis whitespace-nowrap text-base font-semibold leading-[30px] tracking-[-0.32px] text-[#fdfdfd]">
            {likesCount}
          </span>
        </button>

        <div
          data-name="Comments"
          className="flex items-center gap-1.5"
        >
          <CommentIcon className="size-6 shrink-0 text-[#fdfdfd]" />
          <span className="overflow-hidden text-ellipsis whitespace-nowrap text-base font-semibold leading-[30px] tracking-[-0.32px] text-[#fdfdfd]">
            {post.commentsCount ?? comments.length}
          </span>
        </div>

        <button
          type="button"
          data-name="Shares"
          disabled={shareMutation.isPending}
          onClick={() => shareMutation.mutate()}
          className="flex items-center gap-1.5 text-[#fdfdfd] disabled:opacity-50"
          aria-label="Share"
        >
          <ShareIcon className="size-6 shrink-0" />
          <span className="overflow-hidden text-ellipsis whitespace-nowrap text-base font-semibold leading-[30px] tracking-[-0.32px]">
            {sharesCount}
          </span>
        </button>
      </div>

      <button
        type="button"
        data-name={saved ? "Saved" : "Save Button"}
        disabled={saveMutation.isPending}
        onClick={() => saveMutation.mutate(saved)}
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
  );

  const emptyState = (
    <div
      data-name="comment empty"
      className="flex flex-1 flex-col items-center justify-center gap-0.5 py-10"
    >
      <p className="text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd] md:text-[#a4a7ae]">
        No Comments yet
      </p>
      <p className="text-sm font-normal leading-7 tracking-[-0.28px] text-[#a4a7ae]">
        Start the conversation
      </p>
    </div>
  );

  const commentList = (
    <div
      data-node-id="41419:7218"
      data-name="Comments Section"
      className="flex min-h-0 w-full flex-1 flex-col gap-3 md:gap-4"
    >
      <p className="hidden overflow-hidden text-ellipsis whitespace-nowrap text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd] md:block">
        Comments
      </p>

      <div
        data-node-id="41419:7184"
        data-name="Comment List"
        className="scrollbar-hide flex min-h-0 w-full flex-1 flex-col gap-3 overflow-y-auto md:gap-4"
      >
        {isLoading ? (
          <p className="py-8 text-center text-sm text-[#a4a7ae]">
            Loading comments...
          </p>
        ) : comments.length ? (
          comments.map((comment) => (
            <div
              key={comment.id}
              data-name="Comment List"
              className="flex w-full flex-col gap-2 border-b border-[#181d27] pb-3 md:gap-2.5 md:pb-4"
            >
              <div
                data-name="Author Info"
                className="flex w-full items-center gap-2"
              >
                <Avatar className="size-10 shrink-0">
                  <AvatarImage src={comment.author.avatarUrl ?? undefined} />
                  <AvatarFallback>
                    {avatarFallback(comment.author.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col items-start justify-center">
                  <p className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold leading-6 text-[#fdfdfd] md:text-sm md:font-bold md:leading-7 md:tracking-[-0.14px]">
                    {comment.author.name || comment.author.username}
                  </p>
                  <p className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-normal leading-4 text-[#a4a7ae]">
                    {timeAgo(comment.createdAt)}
                  </p>
                </div>
                {comment.isMine ? (
                  <button
                    type="button"
                    aria-label="Delete comment"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate(comment.id)}
                    className="shrink-0 text-[#a4a7ae] transition hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
              <p className="w-full overflow-hidden text-ellipsis text-xs font-normal leading-6 tracking-[-0.36px] text-[#fdfdfd] md:text-sm md:leading-7 md:tracking-[-0.28px]">
                {comment.content}
              </p>
            </div>
          ))
        ) : (
          emptyState
        )}
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogPortal>
        {/* Overlay — Figma 37418:9955 */}
        <DialogPrimitive.Overlay
          data-slot="dialog-overlay"
          data-name="Overlay"
          className="fixed inset-0 z-50 bg-[rgba(10,13,18,0.8)] duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        />

        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(
            "fixed z-50 outline-none",
            // Mobile — Figma 41444:4810 (bottom sheet)
            "inset-x-0 bottom-0 top-auto flex w-full translate-x-0 translate-y-0 flex-col items-end gap-2",
            "data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-10",
            "data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-10",
            // Desktop — Figma 41420:1031 (Main Container)
            "md:inset-auto md:top-1/2 md:left-1/2 md:bottom-auto md:w-full md:max-w-[1200px] md:-translate-x-1/2 md:-translate-y-1/2 md:gap-6",
            "md:data-open:slide-in-from-bottom-0 md:data-open:zoom-in-95",
            "md:data-closed:slide-out-to-bottom-0 md:data-closed:zoom-out-95",
          )}
        >
          {/* Close — Figma x-close */}
          <div
            data-name="Close Button"
            className="flex w-full items-center justify-end px-4 md:w-auto md:px-0"
          >
            <DialogClose
              data-name="x-close"
              className="flex size-6 shrink-0 items-center justify-center text-[#fdfdfd] transition hover:opacity-80"
              aria-label="Close"
            >
              <CloseIcon className="size-6" />
            </DialogClose>
          </div>

          {/*
            Mobile Comments Section — Figma 41444:6966
            Desktop Content Container — Figma 41419:7221
          */}
          <div
            data-node-id="41419:7221"
            data-name="Content Container"
            className={cn(
              "flex w-full flex-col bg-[#0a0d12]",
              // Mobile bottom sheet
              "max-h-[min(570px,70vh)] gap-3 rounded-t-2xl px-4 pt-4 pb-8",
              // Desktop split layout
              "md:h-[min(720px,calc(100vh-140px))] md:max-h-none md:flex-row md:items-stretch md:gap-0 md:rounded-none md:p-0 md:overflow-hidden",
            )}
          >
            {/* Desktop image — Figma 41419:6119 */}
            <div
              data-node-id="41419:6119"
              data-name="Image"
              className="relative hidden aspect-square shrink-0 overflow-hidden md:block md:h-full md:w-auto md:max-w-[60%]"
            >
              <Image
                src={post.imageUrl}
                alt={post.caption || "Post image"}
                fill
                className="object-cover"
                sizes="720px"
                priority
              />
            </div>

            {/* Post Container — Figma 41419:7220 / mobile Comments Section */}
            <div
              data-node-id="41419:7220"
              data-name="Post Container"
              className={cn(
                "flex min-h-0 min-w-0 flex-1 flex-col",
                "md:h-full md:gap-[46px] md:p-5",
              )}
            >
              <DialogTitle className="sr-only">Comments</DialogTitle>

              {/* Mobile title */}
              <p className="w-full overflow-hidden text-ellipsis text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd] md:hidden">
                Comments
              </p>

              {/* Desktop Post Content — Figma 41419:7219 */}
              <div
                data-node-id="41419:7219"
                data-name="Post Content"
                className="flex min-h-0 flex-1 flex-col gap-3 md:gap-4"
              >
                {/* Post Header — Figma 41419:6540 (desktop only) */}
                <div
                  data-node-id="41419:6540"
                  data-name="Post Header"
                  className="hidden w-full shrink-0 flex-col gap-2 md:flex"
                >
                  <div
                    data-node-id="41420:11176"
                    className="flex w-full items-center justify-between"
                  >
                    <Link
                      href={`/u/${post.author.username}`}
                      data-name="User Info"
                      className="flex items-center gap-[13px]"
                      onClick={() => onOpenChange(false)}
                    >
                      <Avatar className="size-10 shrink-0">
                        <AvatarImage
                          src={post.author.avatarUrl ?? undefined}
                        />
                        <AvatarFallback>
                          {avatarFallback(post.author.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div
                        data-name="User Details"
                        className="flex flex-col items-start justify-center gap-0.5"
                      >
                        <p className="text-sm font-bold leading-7 tracking-[-0.14px] text-[#fdfdfd]">
                          {post.author.name || post.author.username}
                        </p>
                        <p className="whitespace-nowrap text-xs font-normal leading-4 text-[#a4a7ae]">
                          {timeAgo(post.createdAt)}
                        </p>
                      </div>
                    </Link>

                    <MoreIcon
                      data-name="More"
                      className="size-6 shrink-0 text-[#fdfdfd]"
                    />
                  </div>

                  {post.caption ? (
                    <p className="w-full text-sm font-normal leading-7 tracking-[-0.28px] text-[#fdfdfd]">
                      {post.caption}
                    </p>
                  ) : null}
                </div>

                <hr className="hidden w-full border-0 border-t border-[#181d27] md:block" />

                {commentList}
              </div>

              {error ? (
                <p className="shrink-0 text-sm text-destructive">{error}</p>
              ) : null}

              {/* Actions Container — Figma 41419:7222 (desktop) */}
              <div
                data-node-id="41419:7222"
                data-name="Actions Container"
                className="mt-auto flex w-full shrink-0 flex-col gap-4 pt-2 md:pt-0"
              >
                <div className="hidden md:block">{actionsRow}</div>
                {commentComposer}
              </div>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
