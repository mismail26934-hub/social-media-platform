import type { QueryClient, InfiniteData } from "@tanstack/react-query";
import type { Post } from "@/lib/types";

type Engagement = {
  liked?: boolean;
  saved?: boolean;
  likesCount?: number;
  sharesCount?: number;
};

type PaginatedPosts = {
  items: Post[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const SAVED_IDS_KEY = "sociality_saved_ids";

/** Client overrides — API often omits or lies about likedByMe/savedByMe. */
const memory = new Map<number, Engagement>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeEngagement(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getEngagementVersion() {
  return version;
}

function loadSavedIds(): Set<number> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(SAVED_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as number[];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function persistSavedId(postId: number, saved: boolean) {
  if (typeof window === "undefined") return;
  const ids = loadSavedIds();
  if (saved) ids.add(postId);
  else ids.delete(postId);
  localStorage.setItem(SAVED_IDS_KEY, JSON.stringify([...ids]));
}

export function readEngagement(post: Post) {
  const local = memory.get(post.id) ?? {};
  const savedFromStorage = loadSavedIds().has(post.id);
  return {
    liked: local.liked ?? !!post.isLiked,
    saved:
      local.saved ??
      (typeof post.isSaved === "boolean" ? post.isSaved : savedFromStorage),
    likesCount: local.likesCount ?? post.likesCount ?? 0,
    sharesCount: local.sharesCount ?? post.sharesCount ?? 0,
  };
}

export function writeEngagement(postId: number, patch: Engagement) {
  memory.set(postId, { ...memory.get(postId), ...patch });
  if (typeof patch.saved === "boolean") {
    persistSavedId(postId, patch.saved);
  }
  emit();
}

function patchPost(post: Post, patch: Engagement): Post {
  return {
    ...post,
    isLiked: patch.liked ?? post.isLiked,
    isSaved: patch.saved ?? post.isSaved,
    likesCount: patch.likesCount ?? post.likesCount,
    sharesCount: patch.sharesCount ?? post.sharesCount,
  };
}

function patchPostList(posts: Post[], postId: number, patch: Engagement) {
  return posts.map((post) =>
    post.id === postId ? patchPost(post, patch) : post,
  );
}

/** Keep React Query caches in sync so remounts don't lose like/save UI. */
export function syncPostEngagement(
  queryClient: QueryClient,
  postId: number,
  patch: Engagement,
) {
  writeEngagement(postId, patch);

  queryClient.setQueryData<Post>(["post", postId], (current) =>
    current ? patchPost(current, patch) : current,
  );

  queryClient.setQueriesData<InfiniteData<PaginatedPosts>>(
    { queryKey: ["feed"] },
    (data) => {
      if (!data?.pages) return data;
      return {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          items: patchPostList(page.items, postId, patch),
        })),
      };
    },
  );

  queryClient.setQueriesData<
    InfiniteData<PaginatedPosts> | Post[] | PaginatedPosts
  >({ queryKey: ["posts"] }, (data) => {
    if (!data) return data;
    if (Array.isArray(data)) return patchPostList(data, postId, patch);
    if ("pages" in data && Array.isArray(data.pages)) {
      return {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          items: patchPostList(page.items, postId, patch),
        })),
      };
    }
    if ("items" in data && Array.isArray(data.items)) {
      return { ...data, items: patchPostList(data.items, postId, patch) };
    }
    return data;
  });

  for (const key of [
    "saved-posts",
    "my-likes",
    "user-likes",
    "profile-posts",
  ] as const) {
    queryClient.setQueriesData<Post[]>({ queryKey: [key] }, (data) =>
      Array.isArray(data) ? patchPostList(data, postId, patch) : data,
    );
  }
}
