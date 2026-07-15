import type { Comment, Post } from "@/lib/types";
import { api, apiRequest } from "./client";
import { writeEngagement } from "@/lib/post-engagement";
import {
  mapComment,
  mapComments,
  mapPaginatedComments,
  mapPaginatedPosts,
  mapPaginatedUsers,
  mapPost,
  mapPosts,
} from "./mappers";

const PAGE_SIZE = 10;

export async function getPublicPosts(page = 1, limit = PAGE_SIZE) {
  const data = await apiRequest<unknown>(() =>
    api.get("/api/posts", { params: { page, limit } }),
  );
  return mapPaginatedPosts(data);
}

export async function getFeed(page = 1, limit = PAGE_SIZE) {
  const data = await apiRequest<unknown>(() =>
    api.get("/api/feed", { params: { page, limit } }),
  );
  return mapPaginatedPosts(data);
}

export async function getPost(id: number) {
  const data = await apiRequest<Record<string, unknown>>(() =>
    api.get(`/api/posts/${id}`),
  );
  return mapPost(data as Parameters<typeof mapPost>[0]);
}

export async function createPost(payload: { caption?: string; image: File }) {
  const form = new FormData();
  form.append("image", payload.image);
  if (payload.caption) form.append("caption", payload.caption);

  const data = await apiRequest<Record<string, unknown>>(() =>
    api.post("/api/posts", form, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  );
  return mapPost(data as Parameters<typeof mapPost>[0]);
}

export async function deletePost(postId: number) {
  return apiRequest<{ deleted: boolean }>(() =>
    api.delete(`/api/posts/${postId}`),
  );
}

export async function likePost(postId: number) {
  const data = await apiRequest<{ liked?: boolean; likeCount?: number }>(() =>
    api.post(`/api/posts/${postId}/like`),
  );
  return {
    liked: data?.liked ?? true,
    likesCount: data?.likeCount,
  };
}

export async function unlikePost(postId: number) {
  const data = await apiRequest<{ liked?: boolean; likeCount?: number }>(() =>
    api.delete(`/api/posts/${postId}/like`),
  );
  return {
    liked: data?.liked ?? false,
    likesCount: data?.likeCount,
  };
}

export async function getPostLikes(postId: number, page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get(`/api/posts/${postId}/likes`, { params: { page } }),
  );
  return mapPaginatedUsers(data);
}

export async function savePost(postId: number) {
  const data = await apiRequest<{ saved?: boolean }>(() =>
    api.post(`/api/posts/${postId}/save`),
  );
  return { saved: data?.saved ?? true };
}

export async function unsavePost(postId: number) {
  const data = await apiRequest<{ saved?: boolean }>(() =>
    api.delete(`/api/posts/${postId}/save`),
  );
  return { saved: data?.saved ?? false };
}

export async function getComments(postId: number, page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get(`/api/posts/${postId}/comments`, { params: { page } }),
  );
  return mapPaginatedComments(data);
}

export async function addComment(postId: number, content: string) {
  const data = await apiRequest<Record<string, unknown>>(() =>
    api.post(`/api/posts/${postId}/comments`, { text: content }),
  );
  return mapComment(data as Parameters<typeof mapComment>[0]);
}

export async function deleteComment(commentId: number) {
  return apiRequest<{ deleted: boolean }>(() =>
    api.delete(`/api/comments/${commentId}`),
  );
}

export async function getSavedPosts(page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get("/api/me/saved", { params: { page } }),
  );
  // /api/me/saved often returns posts without author/savedByMe — mapper is
  // tolerant of missing author; force isSaved so the Saved tab stays correct.
  return mapPosts(data).map((post) => {
    writeEngagement(post.id, { saved: true });
    return { ...post, isSaved: true };
  });
}

export async function getMyLikes(page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get("/api/me/likes", { params: { page } }),
  );
  return mapPosts(data);
}

export async function getUserLikes(username: string, page = 1) {
  const data = await apiRequest<unknown>(() =>
    api.get(`/api/users/${username}/likes`, { params: { page } }),
  );
  return mapPosts(data);
}

export { mapComments };
export type { Comment, Post };
