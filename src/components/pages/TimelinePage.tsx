"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { AppHeader, MobileNav } from "@/components/layout/AppHeader";
import { PostCard } from "@/components/post/PostCard";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeed, getPublicPosts } from "@/lib/api/posts";
import { useAppSelector } from "@/store";

export function TimelinePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useAppSelector((s) => s.auth.token);
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const [showSuccess, setShowSuccess] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchParams.get("posted") === "1") {
      setShowSuccess(true);
      router.replace("/feed");
    }
  }, [searchParams, router]);

  const feedQuery = useInfiniteQuery({
    queryKey: ["feed", "private"],
    queryFn: ({ pageParam }) => getFeed(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: hydrated && !!token,
  });

  const feedCount =
    feedQuery.data?.pages.flatMap((page) => page.items).length ?? 0;
  const feedEmpty =
    !!token && !feedQuery.isLoading && !feedQuery.isError && feedCount === 0;

  const publicQuery = useInfiniteQuery({
    queryKey: ["feed", "public"],
    queryFn: ({ pageParam }) => getPublicPosts(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.pagination;
      return page < totalPages ? page + 1 : undefined;
    },
    // Guests always; logged-in users when personal feed has no posts yet
    enabled: hydrated && (!token || feedEmpty),
  });

  const usePublic = !token || feedEmpty;
  const activeQuery = usePublic ? publicQuery : feedQuery;

  const {
    data,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = activeQuery;

  const posts = data?.pages.flatMap((page) => page.items) ?? [];
  const showLoading = token
    ? feedQuery.isLoading ||
      (feedEmpty && publicQuery.isLoading && posts.length === 0)
    : publicQuery.isLoading;

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return (
    <div className="min-h-screen bg-black">
      <AppHeader onAddPost={() => token && router.push("/posts/new")} />

      {showSuccess ? (
        <div
          className="profile-success-alert"
          role="status"
          data-node-id="41423:13475"
          data-name="Alert"
        >
          <span className="min-w-0 flex-1">Success Post</span>
          <button
            type="button"
            onClick={() => setShowSuccess(false)}
            aria-label="Dismiss notification"
            className="flex size-4 shrink-0 items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/add-post/alert-close.svg"
              alt=""
              width={16}
              height={16}
              className="size-4"
            />
          </button>
        </div>
      ) : null}

      <main className="post-feed">
        {showLoading ? (
          Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-8 w-2/3 rounded-lg" />
            </div>
          ))
        ) : isError ? (
          <div className="py-16 text-center">
            <p className="font-bold">Failed to load feed</p>
            <button
              type="button"
              className="mt-4 text-brand-soft"
              onClick={() => refetch()}
            >
              Try again
            </button>
          </div>
        ) : posts.length ? (
          <>
            {posts.map((post, index) => (
              <PostCard
                key={post.id}
                post={post}
                showDivider={index < posts.length - 1}
              />
            ))}
            <div ref={loadMoreRef} className="py-4 text-center">
              {isFetchingNextPage ? (
                <p className="text-sm text-muted-foreground">Loading more...</p>
              ) : null}
            </div>
          </>
        ) : (
          <div className="py-16 text-center text-muted-foreground">
            {token
              ? "Your feed is empty. Follow people to see their posts!"
              : "No posts yet. Login to see your personalized feed!"}
          </div>
        )}
      </main>

      {token ? (
        <MobileNav
          active="home"
          onAddPost={() => router.push("/posts/new")}
        />
      ) : (
        <MobileNav active="home" onAddPost={() => router.push("/login")} />
      )}
    </div>
  );
}
