export type User = {
  id: number;
  username: string;
  name: string;
  email?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  phone?: string | null;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  likesCount?: number;
  isFollowing?: boolean;
};

export type Post = {
  id: number;
  imageUrl: string;
  caption?: string | null;
  createdAt: string;
  author: User;
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  isLiked?: boolean;
  isSaved?: boolean;
};

export type Comment = {
  id: number;
  content: string;
  createdAt: string;
  author: User;
  isMine?: boolean;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: PaginationMeta;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type AuthPayload = {
  token: string;
  user: User;
};
