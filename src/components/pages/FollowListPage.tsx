"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AppHeader, MobileNav } from "@/components/layout/AppHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getFollowers,
  getFollowing,
  getMyFollowers,
  getMyFollowing,
} from "@/lib/api/users";
import { avatarFallback } from "@/lib/format";
import { useAppSelector } from "@/store";
import { ArrowLeft } from "lucide-react";

type FollowListPageProps = {
  type: "followers" | "following";
  username?: string;
};

export function FollowListPage({ type, username }: FollowListPageProps) {
  const router = useRouter();
  const token = useAppSelector((s) => s.auth.token);
  const authUser = useAppSelector((s) => s.auth.user);
  const isOwn = !username || username === authUser?.username;
  const title = type === "followers" ? "Followers" : "Following";

  const { data, isLoading } = useQuery({
    queryKey: ["follow-list", type, username ?? "me"],
    queryFn: async () => {
      if (isOwn) {
        return type === "followers" ? getMyFollowers() : getMyFollowing();
      }
      return type === "followers"
        ? getFollowers(username!)
        : getFollowing(username!);
    },
    enabled: isOwn ? !!token : !!username,
  });

  const users = data?.items ?? [];

  return (
    <div className="min-h-screen bg-black">
      <AppHeader />

      <main className="mx-auto w-full max-w-[600px] px-4 pb-28 pt-6 md:pb-10 md:pt-10">
        <div className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex size-8 items-center justify-center"
            aria-label="Go back"
          >
            <ArrowLeft className="size-6" />
          </button>
          <h1 className="text-xl font-bold">{title}</h1>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : users.length ? (
          <div className="space-y-1">
            {users.map((user) => (
              <Link
                key={user.id}
                href={`/u/${user.username}`}
                className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-white/5"
              >
                <Avatar className="size-12">
                  <AvatarImage src={user.avatarUrl ?? undefined} />
                  <AvatarFallback>{avatarFallback(user.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.username}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center text-muted-foreground">
            No {type} yet
          </div>
        )}
      </main>

      {token ? <MobileNav active="profile" /> : null}
    </div>
  );
}
