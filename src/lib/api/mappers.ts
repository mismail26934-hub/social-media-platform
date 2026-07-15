import type { Comment, PaginationMeta, Post, User } from "@/lib/types";

type ApiUser = {
  id: number;
  username: string;
  name?: string | null;
  email?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  phone?: string | null;
  counts?: {
    post?: number;
    followers?: number;
    following?: number;
    likes?: number;
  };
  isFollowing?: boolean;
  isFollowedByMe?: boolean;
  isMe?: boolean;
};

type ApiPost = {
  id: number;
  imageUrl: string;
  caption?: string | null;
  createdAt: string;
  author?: ApiUser | null;
  likeCount?: number;
  commentCount?: number;
  shareCount?: number;
  likedByMe?: boolean;
  savedByMe?: boolean;
};

type ApiComment = {
  id: number;
  content?: string;
  text?: string;
  createdAt: string;
  author: ApiUser;
  isMine?: boolean;
};

type PaginatedPayload<T> = {
  items?: T[];
  posts?: T[];
  users?: T[];
  comments?: T[];
  pagination?: PaginationMeta;
};

export function mapUser(raw?: ApiUser | null): User {
  if (!raw) {
    return { id: 0, username: "unknown", name: "Unknown" };
  }
  const username = raw.username ?? "";
  return {
    id: raw.id,
    username,
    name: raw.name?.trim() || username,
    email: raw.email,
    avatarUrl: raw.avatarUrl,
    bio:
      typeof raw.bio === "string"
        ? raw.bio.trim() || null
        : ((raw as { biography?: string | null }).biography?.trim() || null),
    phone: raw.phone,
    postsCount: raw.counts?.post,
    followersCount: raw.counts?.followers,
    followingCount: raw.counts?.following,
    likesCount: raw.counts?.likes,
    isFollowing: raw.isFollowing ?? raw.isFollowedByMe,
  };
}

export function mapPost(raw: ApiPost): Post {
  return {
    id: raw.id,
    imageUrl: raw.imageUrl,
    caption: raw.caption,
    createdAt: raw.createdAt,
    author: mapUser(raw.author),
    likesCount: raw.likeCount ?? 0,
    commentsCount: raw.commentCount ?? 0,
    sharesCount: raw.shareCount ?? 0,
    isLiked: raw.likedByMe ?? false,
    // Backend often omits savedByMe; undefined must stay undefined so client
    // overrides are not wiped by a false default.
    isSaved: raw.savedByMe,
  };
}

export function mapComment(raw: ApiComment): Comment {
  return {
    id: raw.id,
    content: raw.text ?? raw.content ?? "",
    createdAt: raw.createdAt,
    author: mapUser(raw.author),
    isMine: raw.isMine,
  };
}

function extractList<T>(data: unknown, keys: string[]): T[] {
  if (Array.isArray(data)) return data as T[];
  const payload = data as Record<string, unknown>;
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key] as T[];
  }
  return [];
}

export function mapPosts(data: unknown) {
  return extractList<ApiPost>(data, ["posts", "items"]).map(mapPost);
}

export function mapUsers(data: unknown) {
  return extractList<ApiUser>(data, ["users", "items"]).map(mapUser);
}

export function mapComments(data: unknown) {
  return extractList<ApiComment>(data, ["comments", "items"]).map(mapComment);
}

export function mapPaginatedPosts(data: unknown) {
  const payload = data as PaginatedPayload<ApiPost>;
  return {
    items: mapPosts(data),
    pagination: payload.pagination ?? {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    },
  };
}

export function mapPaginatedUsers(data: unknown) {
  const payload = data as PaginatedPayload<ApiUser>;
  return {
    items: mapUsers(data),
    pagination: payload.pagination ?? {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    },
  };
}

export function mapPaginatedComments(data: unknown) {
  const payload = data as PaginatedPayload<ApiComment>;
  return {
    items: mapComments(data),
    pagination: payload.pagination ?? {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
  };
}
