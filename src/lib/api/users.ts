import type { User } from "@/lib/types";
import { api, apiRequest } from "./client";
import {
  mapPost,
  mapPosts,
  mapUser,
  mapUsers,
  mapPaginatedUsers,
} from "./mappers";

type MeResponse = {
  profile?: Parameters<typeof mapUser>[0];
  stats?: {
    posts?: number;
    followers?: number;
    following?: number;
    likes?: number;
  };
};

export async function getMe() {
  const data = await apiRequest<MeResponse | Parameters<typeof mapUser>[0]>(
    () => api.get("/api/me"),
  );

  // GET /api/me returns { profile, stats }; other shapes may be a flat user
  const wrapped = data as MeResponse;
  const raw = wrapped.profile ?? (data as Parameters<typeof mapUser>[0]);
  const user = mapUser(raw);

  if (wrapped.stats) {
    user.postsCount = wrapped.stats.posts ?? user.postsCount;
    user.followersCount = wrapped.stats.followers ?? user.followersCount;
    user.followingCount = wrapped.stats.following ?? user.followingCount;
    user.likesCount = wrapped.stats.likes ?? user.likesCount;
  }

  return user;
}

export async function updateMe(payload: Partial<User> & { avatar?: File }) {
  if (payload.avatar) {
    const form = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (key === "avatar" && value instanceof File) {
        form.append("avatar", value);
      } else if (value !== undefined && value !== null && key !== "avatar") {
        form.append(key, String(value));
      }
    });
    const data = await apiRequest<Record<string, unknown>>(() =>
      api.patch("/api/me", form, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );
    return mapUser(data as Parameters<typeof mapUser>[0]);
  }

  const data = await apiRequest<Record<string, unknown>>(() =>
    api.patch("/api/me", payload),
  );
  return mapUser(data as Parameters<typeof mapUser>[0]);
}

export async function searchUsers(query: string, page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get("/api/users/search", { params: { q: query, page } }),
  );
  return mapUsers(data);
}

export async function getUser(username: string) {
  const data = await apiRequest<MeResponse | Parameters<typeof mapUser>[0]>(
    () => api.get(`/api/users/${encodeURIComponent(username)}`),
  );

  // Some backends return { profile, stats } (same shape as /api/me)
  const wrapped = data as MeResponse;
  const raw = wrapped.profile ?? (data as Parameters<typeof mapUser>[0]);
  const user = mapUser(raw);

  if (wrapped.stats) {
    user.postsCount = wrapped.stats.posts ?? user.postsCount;
    user.followersCount = wrapped.stats.followers ?? user.followersCount;
    user.followingCount = wrapped.stats.following ?? user.followingCount;
    user.likesCount = wrapped.stats.likes ?? user.likesCount;
  }

  return user;
}

export async function getUserPosts(username: string, page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get(`/api/users/${username}/posts`, { params: { page } }),
  );
  return mapPosts(data);
}

export async function followUser(username: string) {
  return apiRequest<{ following: boolean }>(() =>
    api.post(`/api/follow/${username}`),
  );
}

export async function unfollowUser(username: string) {
  return apiRequest<{ following: boolean }>(() =>
    api.delete(`/api/follow/${username}`),
  );
}

export async function getFollowers(username: string, page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get(`/api/users/${username}/followers`, { params: { page } }),
  );
  return mapPaginatedUsers(data);
}

export async function getFollowing(username: string, page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get(`/api/users/${username}/following`, { params: { page } }),
  );
  return mapPaginatedUsers(data);
}

export async function getMyFollowers(page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get("/api/me/followers", { params: { page } }),
  );
  return mapPaginatedUsers(data);
}

export async function getMyFollowing(page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get("/api/me/following", { params: { page } }),
  );
  return mapPaginatedUsers(data);
}
