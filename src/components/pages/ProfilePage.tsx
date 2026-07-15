"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, X } from "lucide-react";
import { AppHeader, MobileNav } from "@/components/layout/AppHeader";
import {
  ProfileGrid,
  ProfileHeader,
  ProfileTabs,
} from "@/components/profile/ProfileSections";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getMe, getUser, getUserPosts } from "@/lib/api/users";
import { getSavedPosts, getMyLikes, getUserLikes } from "@/lib/api/posts";
import { followUser, unfollowUser } from "@/lib/api/users";
import { avatarFallback } from "@/lib/format";
import { useAppSelector } from "@/store";
import { AuthGuard } from "@/components/auth/AuthGuard";

type ProfileTab = "gallery" | "saved" | "likes";

type ProfilePageProps = {
  username?: string;
};

export function ProfilePage({ username }: ProfilePageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authUser = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);
  const isOwnProfile = !username || username === authUser?.username;
  const [tab, setTab] = useState<ProfileTab>("gallery");
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isOwnProfile && tab === "likes") setTab("gallery");
    if (!isOwnProfile && tab === "saved") setTab("gallery");
  }, [isOwnProfile, tab]);

  useEffect(() => {
    if (searchParams.get("updated") === "1") {
      setShowSuccess(true);
      router.replace(isOwnProfile ? "/me" : `/u/${username}`);
    }
  }, [searchParams, router, isOwnProfile, username]);

  const { data: me, isLoading: meLoading } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    enabled: !!token && isOwnProfile,
  });

  const { data: publicUser, isLoading: userLoading } = useQuery({
    queryKey: ["user", username],
    queryFn: () => getUser(username!),
    enabled: !!username && !isOwnProfile,
  });

  const user = isOwnProfile ? me ?? authUser : publicUser;
  const headerName = user?.name || user?.username || "Profile";

  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["profile-posts", user?.username, tab, isOwnProfile],
    queryFn: async () => {
      if (!user?.username) return [];
      if (tab === "saved" && isOwnProfile) return getSavedPosts();
      if (tab === "likes") {
        return isOwnProfile
          ? getMyLikes()
          : getUserLikes(user.username);
      }
      return getUserPosts(user.username);
    },
    enabled: !!user?.username,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("No user");
      if (user.isFollowing) return unfollowUser(user.username);
      return followUser(user.username);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", username] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });

  const loading = isOwnProfile
    ? (!me && meLoading) || (!me && !authUser)
    : userLoading || !user;

  const content = (
    <div
      className="min-h-screen bg-black"
      data-node-id="41423:13838"
      data-name="Success Update Profile"
    >
      {/* Desktop header — Figma After Login */}
      <div className="hidden md:block">
        <AppHeader onAddPost={() => token && router.push("/posts/new")} />
      </div>

      {/* Mobile only — back + name + avatar (hidden on md+) */}
      <header
        className="profile-mobile-header"
        data-node-id="41437:11412"
        data-name="Header"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link
            href="/feed"
            className="flex size-6 shrink-0 items-center justify-center text-[#fdfdfd]"
            aria-label="Back to feed"
          >
            <ArrowLeft className="size-6" strokeWidth={2} />
          </Link>
          <h1 className="truncate text-base font-bold leading-[30px] tracking-[-0.32px] text-[#fdfdfd]">
            {headerName}
          </h1>
        </div>
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={user?.avatarUrl ?? undefined} />
          <AvatarFallback className="text-xs">
            {avatarFallback(headerName)}
          </AvatarFallback>
        </Avatar>
      </header>

      {showSuccess ? (
        <div
          className="profile-success-alert"
          role="status"
          data-node-id="41423:13943"
          data-name="Alert"
        >
          <span className="min-w-0 flex-1">Profile Success Update</span>
          <button
            type="button"
            onClick={() => setShowSuccess(false)}
            aria-label="Dismiss notification"
            className="flex size-4 shrink-0 items-center justify-center"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      <main
        data-node-id="41417:9956"
        data-name="Profile"
        className="profile-shell flex flex-col gap-4"
      >
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : user ? (
          <>
            <ProfileHeader
              user={user}
              username={username}
              isOwnProfile={isOwnProfile}
              followLoading={followMutation.isPending}
              onFollowToggle={() => token && followMutation.mutate()}
            />

            <div
              data-node-id="41417:9955"
              data-name="Gallery Container"
              className="flex w-full flex-col gap-6"
            >
              <ProfileTabs
                active={tab}
                onChange={setTab}
                showSaved={isOwnProfile}
                showLikes={!isOwnProfile}
              />

              {postsLoading ? (
                <div className="grid grid-cols-3 gap-[2px] md:gap-1">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Skeleton
                      key={index}
                      className="aspect-square rounded-[3px] md:rounded-[6px]"
                    />
                  ))}
                </div>
              ) : (
                <ProfileGrid
                  posts={posts}
                  emptyTitle={
                    tab === "saved"
                      ? "No saved posts"
                      : tab === "likes"
                        ? "No liked posts"
                        : isOwnProfile
                          ? "Your story starts here"
                          : "No posts yet"
                  }
                  emptyDescription={
                    tab === "saved"
                      ? "Save posts from the feed to find them here."
                      : tab === "likes"
                        ? "Posts you like will show up here."
                        : isOwnProfile
                          ? "Share your first post and let the world see your moments, passions, and memories. Make this space truly yours."
                          : "This user hasn't shared any posts yet."
                  }
                  emptyActionLabel={
                    tab === "gallery" && isOwnProfile
                      ? "Upload My First Post"
                      : "Explore Feed"
                  }
                  emptyActionHref={
                    tab === "gallery" && isOwnProfile
                      ? "/posts/new"
                      : "/feed"
                  }
                  showEmptyAction={
                    isOwnProfile || tab === "saved" || tab === "likes"
                  }
                />
              )}
            </div>
          </>
        ) : null}
      </main>

      {token ? (
        <MobileNav
          active={isOwnProfile ? "profile" : "none"}
          onAddPost={() => router.push("/posts/new")}
        />
      ) : null}
    </div>
  );

  if (isOwnProfile) {
    return <AuthGuard>{content}</AuthGuard>;
  }

  return content;
}
