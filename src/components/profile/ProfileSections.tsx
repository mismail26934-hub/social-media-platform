"use client";

import type { ReactNode } from "react";
import { Fragment } from "react";
import Link from "next/link";
import type { User, Post } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  GridIcon,
  LikeIcon,
  SaveIcon,
  ShareIcon,
} from "@/components/icons/AppIcons";
import { avatarFallback } from "@/lib/format";
import { getAppOrigin } from "@/lib/share";
import { cn } from "@/lib/utils";

type ProfileHeaderProps = {
  user: User;
  isOwnProfile?: boolean;
  onFollowToggle?: () => void;
  followLoading?: boolean;
  username?: string;
};

export function ProfileHeader({
  user,
  isOwnProfile,
  onFollowToggle,
  followLoading,
  username,
}: ProfileHeaderProps) {
  const profileUsername = username ?? user.username;
  const displayName = user.name || user.username;

  const stats = [
    {
      label: "Post",
      value: user.postsCount ?? 0,
      href: undefined as string | undefined,
    },
    {
      label: "Followers",
      value: user.followersCount ?? 0,
      href: isOwnProfile
        ? "/me/followers"
        : `/u/${profileUsername}/followers`,
    },
    {
      label: "Following",
      value: user.followingCount ?? 0,
      href: isOwnProfile
        ? "/me/following"
        : `/u/${profileUsername}/following`,
    },
    {
      label: "Likes",
      value: user.likesCount ?? 0,
      href: undefined as string | undefined,
    },
  ];

  const shareProfile = () => {
    const path =
      typeof window !== "undefined" ? window.location.pathname : `/${profileUsername}`;
    const url = `${getAppOrigin()}${path}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      void navigator.share({
        title: displayName,
        url,
      });
    } else if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(url);
    }
  };

  return (
    <section
      data-node-id="41417:9856"
      data-name="Post Container"
      className="flex w-full flex-col gap-4"
    >
      {/* Header — mobile stacked / desktop row (Figma 41417:9854) */}
      <div
        data-node-id="41417:9854"
        data-name="Header"
        className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4"
      >
        <div
          data-node-id="41417:9852"
          data-name="User Info Container"
          className="flex items-center gap-3 md:items-end md:gap-5"
        >
          <Avatar className="size-16 shrink-0">
            <AvatarImage src={user.avatarUrl ?? undefined} />
            <AvatarFallback>{avatarFallback(displayName)}</AvatarFallback>
          </Avatar>
          <div
            data-node-id="41417:9677"
            data-name="User Info"
            className="flex flex-col items-start text-sm leading-7 tracking-[-0.14px] text-[#fdfdfd] md:text-base md:leading-[30px] md:tracking-[-0.32px]"
          >
            <h1 className="font-bold tracking-[-0.14px] md:tracking-[-0.32px]">
              {displayName}
            </h1>
            <p className="font-normal tracking-[-0.28px] md:tracking-[-0.32px]">
              {user.username}
            </p>
          </div>
        </div>

        <div
          data-node-id="41417:9853"
          data-name="Actions Container"
          className="flex w-full items-center gap-3 md:w-auto md:shrink-0"
        >
          {isOwnProfile ? (
            <Button
              asChild
              variant="outline"
              className="h-10 flex-1 rounded-full border-[#181d27] bg-transparent px-4 text-sm font-bold tracking-[-0.14px] text-[#fdfdfd] hover:bg-white/5 md:h-12 md:w-[130px] md:flex-none md:p-2 md:text-base md:tracking-[-0.32px]"
            >
              <Link href="/me/edit">Edit Profile</Link>
            </Button>
          ) : (
            <Button
              variant={user.isFollowing ? "outline" : "default"}
              data-name="Button"
              className={cn(
                "h-10 flex-1 rounded-full text-sm font-bold tracking-[-0.14px] md:h-12 md:flex-none md:text-base md:tracking-[-0.32px]",
                user.isFollowing
                  ? "gap-2 border-[#181d27] bg-transparent px-4 text-[#fdfdfd] hover:bg-white/5 md:px-4"
                  : "bg-brand px-4 hover:bg-brand/90 md:px-6",
              )}
              disabled={followLoading}
              onClick={onFollowToggle}
            >
              {user.isFollowing ? (
                <>
                  <span className="relative size-5 shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/profile/check-circle.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="size-5"
                    />
                  </span>
                  Following
                </>
              ) : (
                "Follow"
              )}
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="size-10 shrink-0 rounded-full border-[#181d27] bg-transparent hover:bg-white/5 md:size-12"
            aria-label="Share profile"
            onClick={shareProfile}
          >
            <ShareIcon className="size-5 md:size-6" />
          </Button>
        </div>
      </div>

      {/* Bio — Desktop 41420:10361 / Mobile 41437:3804 */}
      {user.bio?.trim() ? (
        <p
          data-node-id="41420:10361"
          data-name="Bio"
          className="w-full overflow-hidden text-ellipsis whitespace-pre-wrap text-sm font-normal leading-7 tracking-[-0.28px] text-[#fdfdfd] md:text-base md:leading-[30px] md:tracking-[-0.32px]"
        >
          {user.bio.trim()}
        </p>
      ) : null}

      {/* Stats Container — Figma 41417:9798 */}
      <div
        data-node-id="41417:9798"
        data-name="Stats Container"
        className="flex w-full items-center gap-6"
      >
        {stats.map((stat, index) => (
          <Fragment key={stat.label}>
            {index > 0 ? (
              <span
                aria-hidden
                className="h-8 w-px shrink-0 self-center bg-[#181d27]"
              />
            ) : null}
            <div
              data-name="Stat"
              className="flex min-w-0 flex-1 flex-col items-center gap-0.5 text-center"
            >
              {stat.href ? (
                <Link href={stat.href} className="w-full hover:opacity-80">
                  <p className="text-lg font-bold leading-8 tracking-[-0.54px] text-[#fdfdfd] md:text-xl md:leading-[34px] md:tracking-[-0.4px]">
                    {stat.value}
                  </p>
                  <p className="text-xs leading-4 text-[#a4a7ae] md:text-base md:leading-[30px] md:tracking-[-0.32px]">
                    {stat.label}
                  </p>
                </Link>
              ) : (
                <>
                  <p className="w-full text-lg font-bold leading-8 tracking-[-0.54px] text-[#fdfdfd] md:text-xl md:leading-[34px] md:tracking-[-0.4px]">
                    {stat.value}
                  </p>
                  <p className="w-full text-xs leading-4 text-[#a4a7ae] md:text-base md:leading-[30px] md:tracking-[-0.32px]">
                    {stat.label}
                  </p>
                </>
              )}
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

type ProfileTab = "gallery" | "saved" | "likes";

type ProfileTabsProps = {
  active: ProfileTab;
  onChange: (tab: ProfileTab) => void;
  showSaved?: boolean;
  showLikes?: boolean;
};

export function ProfileTabs({
  active,
  onChange,
  showSaved = true,
  showLikes = false,
}: ProfileTabsProps) {
  const tabs: {
    key: ProfileTab;
    label: string;
    icon: (isActive: boolean) => ReactNode;
  }[] = [
    {
      key: "gallery",
      label: "Gallery",
      icon: () => <GridIcon className="size-5 md:size-6" />,
    },
  ];

  if (showLikes) {
    tabs.push({
      key: "likes",
      label: "Liked",
      icon: (isActive) => (
        <LikeIcon
          className="size-5 md:size-6"
          fill={isActive ? "currentColor" : "none"}
        />
      ),
    });
  }

  if (showSaved) {
    tabs.push({
      key: "saved",
      label: "Saved",
      icon: (isActive) => (
        <SaveIcon
          className="size-5 md:size-6"
          fill={isActive ? "currentColor" : "none"}
        />
      ),
    });
  }

  return (
    <div
      data-node-id="41417:9938"
      data-name="Gallery Header"
      className="flex w-full items-center"
    >
      {tabs.map((tab) => {
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            data-name="Tab"
            onClick={() => onChange(tab.key)}
            className={cn(
              "flex h-12 flex-1 items-center justify-center gap-2 px-6 text-sm tracking-[-0.14px] transition md:gap-3 md:text-base md:tracking-[-0.32px]",
              isActive
                ? "border-b-2 border-[#fdfdfd] font-bold text-[#fdfdfd]"
                : "border-b border-[#181d27] font-medium text-[#a4a7ae]",
            )}
          >
            {tab.icon(isActive)}
            <span className="whitespace-nowrap">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ProfileGrid({
  posts,
  emptyTitle = "Your story starts here",
  emptyDescription = "Share your first post and let the world see your moments, passions, and memories. Make this space truly yours.",
  emptyActionLabel = "Upload My First Post",
  emptyActionHref = "/posts/new",
  showEmptyAction = true,
}: {
  posts: Post[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  emptyActionHref?: string;
  showEmptyAction?: boolean;
}) {
  if (!posts.length) {
    return (
      <div
        data-node-id="41439:4768"
        data-name="Empty Post"
        className="flex w-full flex-col items-center justify-center gap-4 py-10 md:mx-auto md:max-w-[453px] md:gap-6 md:py-16"
      >
        <div
          data-node-id="41439:4769"
          data-name="content"
          className="flex w-full flex-col items-center gap-1 text-center"
        >
          <p className="w-full text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd] md:text-lg md:leading-8 md:tracking-[-0.54px]">
            {emptyTitle}
          </p>
          <p className="w-full text-sm font-normal leading-7 tracking-[-0.28px] text-[#a4a7ae] md:text-base md:leading-[30px] md:tracking-[-0.32px]">
            {emptyDescription}
          </p>
        </div>
        {showEmptyAction ? (
          <Button
            asChild
            data-node-id="41439:4772"
            data-name="Button"
            className="h-10 w-[259px] rounded-[100px] bg-brand p-2 text-sm font-bold leading-7 tracking-[-0.14px] text-[#fdfdfd] hover:bg-brand/90 md:h-12 md:text-base md:leading-[30px] md:tracking-[-0.32px]"
          >
            <Link href={emptyActionHref}>{emptyActionLabel}</Link>
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div
      data-node-id="41417:9862"
      data-name="Gallery Images"
      className="grid w-full grid-cols-3 gap-[2px] md:gap-1"
    >
      {posts.map((post) => (
        <Link
          key={post.id}
          href={`/posts/${post.id}`}
          data-name="Image"
          className="relative aspect-square overflow-hidden rounded-[3px] bg-[#0a0d12] md:rounded-[6px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.imageUrl}
            alt={post.caption ?? "Post"}
            className="size-full object-cover"
          />
        </Link>
      ))}
    </div>
  );
}
