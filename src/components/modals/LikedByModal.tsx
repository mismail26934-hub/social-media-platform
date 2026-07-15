"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getPostLikes } from "@/lib/api/posts";
import { followUser, unfollowUser } from "@/lib/api/users";
import { ApiError } from "@/lib/api/client";
import { avatarFallback } from "@/lib/format";
import type { Paginated, User } from "@/lib/types";
import {
  Dialog,
  DialogClose,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  CheckCircleIcon,
  CloseIcon,
} from "@/components/icons/AppIcons";
import { useAppSelector } from "@/store";
import { cn } from "@/lib/utils";
import { Dialog as DialogPrimitive } from "radix-ui";

type LikedByModalProps = {
  postId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type PostLikesData = Paginated<User>;

function patchLikeUserFollow(
  data: PostLikesData | undefined,
  userId: number,
  isFollowing: boolean,
): PostLikesData | undefined {
  if (!data) return data;
  return {
    ...data,
    items: data.items.map((u) =>
      u.id === userId ? { ...u, isFollowing } : u,
    ),
  };
}

function LikedUserRow({
  user,
  postId,
  isSelf,
  onNavigate,
}: {
  user: User;
  postId: number;
  isSelf: boolean;
  onNavigate: () => void;
}) {
  const token = useAppSelector((s) => s.auth.token);
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const following = !!user.isFollowing;
  const likesKey = ["post-likes", postId] as const;

  const followMutation = useMutation({
    mutationFn: async () => {
      if (following) return unfollowUser(user.username);
      return followUser(user.username);
    },
    onMutate: async () => {
      setError(null);
      await queryClient.cancelQueries({ queryKey: likesKey });
      const previous = queryClient.getQueryData<PostLikesData>(likesKey);
      const nextFollowing = !following;
      queryClient.setQueryData<PostLikesData>(likesKey, (old) =>
        patchLikeUserFollow(old, user.id, nextFollowing),
      );
      return { previous, nextFollowing };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(likesKey, ctx.previous);
      }
      setError(err instanceof ApiError ? err.message : "Follow failed");
    },
    onSuccess: (_data, _vars, ctx) => {
      // Keep optimistic isFollowing — likes API often omits this field.
      if (ctx) {
        queryClient.setQueryData<PostLikesData>(likesKey, (old) =>
          patchLikeUserFollow(old, user.id, ctx.nextFollowing),
        );
      }
      queryClient.invalidateQueries({ queryKey: ["follow-list"] });
      queryClient.invalidateQueries({ queryKey: ["user", user.username] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });

  return (
    <div
      data-name="List Liked"
      className="flex w-full flex-col gap-1"
    >
      <div className="flex w-full items-center justify-between gap-3">
        <Link
          href={`/u/${user.username}`}
          onClick={onNavigate}
          data-node-id="41423:12268"
          data-name="User Info"
          className="flex min-w-0 flex-1 items-center gap-2"
        >
          <Avatar className="size-12 shrink-0">
            <AvatarImage src={user.avatarUrl ?? undefined} />
            <AvatarFallback>{avatarFallback(user.name)}</AvatarFallback>
          </Avatar>
          <div
            data-name="User Details"
            className="flex min-w-0 flex-1 flex-col items-start justify-center text-sm leading-7"
          >
            <p className="w-full truncate font-bold tracking-[-0.14px] text-[#fdfdfd]">
              {user.name || user.username}
            </p>
            <p className="w-full truncate font-normal tracking-[-0.28px] text-[#a4a7ae]">
              {user.username}
            </p>
          </div>
        </Link>

        {!isSelf && token ? (
          <Button
            type="button"
            data-name="Button"
            disabled={followMutation.isPending}
            onClick={() => followMutation.mutate()}
            className={cn(
              "h-10 shrink-0 rounded-full text-sm font-bold leading-7 tracking-[-0.14px] text-[#fdfdfd]",
              following
                ? "gap-2 border border-[#181d27] bg-transparent px-4 hover:bg-white/5"
                : "bg-brand px-6 hover:bg-brand/90",
            )}
          >
            {following ? (
              <>
                <CheckCircleIcon className="size-5" />
                Following
              </>
            ) : (
              "Follow"
            )}
          </Button>
        ) : null}
      </div>
      {error ? (
        <p className="text-xs text-[#b41759]">{error}</p>
      ) : null}
    </div>
  );
}

export function LikedByModal({ postId, open, onOpenChange }: LikedByModalProps) {
  const authUser = useAppSelector((s) => s.auth.user);

  const { data, isLoading } = useQuery({
    queryKey: ["post-likes", postId],
    queryFn: () => getPostLikes(postId),
    enabled: open,
  });

  const users = data?.items ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        {/* Overlay — Figma 41444:7423 */}
        <DialogPrimitive.Overlay
          data-slot="dialog-overlay"
          data-node-id="41444:7423"
          data-name="Overlay"
          className="fixed inset-0 z-50 bg-[rgba(10,13,18,0.8)] duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        />

        <DialogPrimitive.Content
          data-slot="dialog-content"
          data-node-id="41444:7522"
          data-name="Likes"
          className={cn(
            "fixed z-50 outline-none",
            // Mobile — Figma 41444:7522 / 41444:7849 (bottom sheet)
            "inset-x-0 bottom-0 top-auto flex w-full translate-x-0 translate-y-0 flex-col items-end gap-2",
            "data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-10",
            "data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-10",
            // Desktop — Figma 41444:7516 (centered modal)
            "md:inset-auto md:top-1/2 md:left-1/2 md:w-full md:max-w-[588px] md:-translate-x-1/2 md:-translate-y-1/2 md:gap-4",
            "md:data-open:zoom-in-95 md:data-open:slide-in-from-bottom-0",
            "md:data-closed:zoom-out-95 md:data-closed:slide-out-to-bottom-0",
          )}
        >
          {/* Close Button — Figma 41444:7846 */}
          <div
            data-node-id="41444:7846"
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
            Mobile Likes Section — Figma 41444:7745
            Desktop Comments List — Figma 41444:7512
          */}
          <div
            data-node-id="41444:7745"
            data-name="Likes Section"
            className={cn(
              "flex w-full flex-col items-start",
              // Mobile bottom sheet
              "gap-3 rounded-t-2xl bg-[#0a0d12] px-4 pt-4 pb-8",
              // Desktop card
              "md:gap-5 md:rounded-2xl md:border md:border-[#181d27] md:p-5",
            )}
          >
            <DialogTitle
              data-node-id="41444:7746"
              className={cn(
                "w-full overflow-hidden text-ellipsis font-bold text-[#fdfdfd]",
                // Mobile: text-md
                "text-base leading-[30px] tracking-[-0.32px]",
                // Desktop: text-xl
                "md:text-xl md:leading-[34px] md:tracking-[-0.4px]",
              )}
            >
              Likes
            </DialogTitle>

            <div
              data-node-id="41444:7791"
              data-name="Comments List"
              className="scrollbar-hide flex max-h-[min(420px,55vh)] w-full flex-col items-start gap-5 overflow-y-auto md:max-h-[min(420px,60vh)]"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-xl" />
                ))
              ) : users.length ? (
                users.map((user) => (
                  <LikedUserRow
                    key={user.id}
                    user={user}
                    postId={postId}
                    isSelf={authUser?.id === user.id}
                    onNavigate={() => onOpenChange(false)}
                  />
                ))
              ) : (
                <p className="w-full py-8 text-center text-sm text-[#a4a7ae]">
                  No likes yet
                </p>
              )}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
