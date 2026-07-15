"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { CloseIcon } from "@/components/icons/AppIcons";
import { searchUsers } from "@/lib/api/users";
import { avatarFallback } from "@/lib/format";
import { useAppSelector } from "@/store";

export function SearchPage() {
  const router = useRouter();
  const hydrated = useAppSelector((s) => s.auth.hydrated);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const { data: results = [], isLoading, isFetching } = useQuery({
    queryKey: ["search-users-page", debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: hydrated && debouncedQuery.length >= 2,
  });

  const hasQuery = debouncedQuery.length >= 2;
  const showEmpty = hasQuery && !isLoading && !isFetching && results.length === 0;
  const showFound = hasQuery && results.length > 0;
  const isSearching = isLoading || isFetching;

  if (!hydrated) return null;

  return (
    <div
      className="min-h-screen bg-black"
      data-node-id={showEmpty ? "41447:8767" : "41444:7053"}
      data-name={showEmpty ? "Not Found" : "Found"}
    >
      {/* Header — Figma 41444:7015 */}
      <header
        data-node-id="41444:7015"
        data-name="Header"
        className="sticky top-0 z-40 flex h-16 w-full items-center gap-4 border-b border-[#181d27] bg-black px-4"
      >
        <div
          data-node-id="41444:7029"
          data-name="Search"
          className="flex h-10 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-[#181d27] bg-[#0a0d12] px-3 py-2"
        >
          <Search className="size-5 shrink-0 text-[#a4a7ae]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            autoFocus
            className="min-w-0 flex-1 bg-transparent text-sm leading-7 tracking-[-0.28px] text-[#fdfdfd] outline-none placeholder:text-[#535862]"
          />
          {query ? (
            <button
              type="button"
              data-name="Close"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#535862] text-[#0a0d12] transition hover:opacity-80"
            >
              <svg
                width="8"
                height="8"
                viewBox="0 0 8 8"
                fill="none"
                aria-hidden
              >
                <path
                  d="M1.5 1.5L6.5 6.5M6.5 1.5L1.5 6.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          ) : null}
        </div>

        <button
          type="button"
          data-name="x-close"
          onClick={() => router.back()}
          aria-label="Close search"
          className="flex size-6 shrink-0 items-center justify-center text-[#fdfdfd] transition hover:opacity-80"
        >
          <CloseIcon className="size-6" />
        </button>
      </header>

      <main className="relative mx-auto w-full max-w-[600px] px-4 pt-4 md:pt-6">
        {isSearching ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : showFound ? (
          /* Results — Figma 41444:7197 */
          <div
            data-node-id="41444:7197"
            className="flex w-full flex-col items-start gap-4"
          >
            {results.map((user) => (
              <Link
                key={user.id}
                href={`/u/${user.username}`}
                data-node-id="41423:12268"
                data-name="User Info"
                className="flex w-full items-center gap-2"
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
            ))}
          </div>
        ) : showEmpty ? (
          /* Not Found — Mobile 41447:8809 / Desktop content 41447:8510 */
          <div
            data-node-id="41447:8510"
            data-name="Content"
            className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center md:min-h-0 md:rounded-[20px] md:border md:border-[#181d27] md:bg-[#0a0d12] md:p-5"
          >
            <div
              data-node-id="41447:8764"
              data-name="content"
              className="flex w-full flex-col items-start justify-center gap-1 text-center md:h-[155px]"
            >
              <p className="w-full text-center text-[16px] font-bold leading-[30px] tracking-[-0.32px] text-[#FDFDFD]">
                No results found
              </p>
              <p className="w-full text-center text-sm font-normal leading-7 tracking-[-0.28px] text-[#a4a7ae]">
                Change your keyword
              </p>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center text-center text-sm text-[#a4a7ae]">
            Type at least 2 characters to search users
          </div>
        )}
      </main>
    </div>
  );
}
