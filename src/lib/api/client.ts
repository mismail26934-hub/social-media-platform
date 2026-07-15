import axios, { AxiosError } from "axios";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "https://be-social-media-api-production.up.railway.app";

export class ApiError extends Error {
  validation: Record<string, string[]>;

  constructor(
    message: string,
    validation: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.validation = validation;
  }
}

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

api.interceptors.request.use((config) => {
  if (!config.headers.Authorization && typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("sociality_session");
      if (raw) {
        const session = JSON.parse(raw) as { token?: string };
        if (session.token) {
          config.headers.Authorization = `Bearer ${session.token}`;
        }
      }
    } catch {
      // ignore invalid session
    }
  }
  return config;
});

type ErrorBody = {
  message?: string;
  data?: Array<{ path?: string; msg?: string }> | Record<string, string[]>;
};

export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (error instanceof AxiosError) {
    const body = error.response?.data as ErrorBody | undefined;
    const message = body?.message ?? error.message ?? "Request failed";
    const validation: Record<string, string[]> = {};

    if (Array.isArray(body?.data)) {
      body.data.forEach((item) => {
        if (item.path && item.msg) {
          validation[item.path] = [...(validation[item.path] ?? []), item.msg];
        }
      });
    }

    return new ApiError(message, validation);
  }

  return new ApiError("Request failed");
}

export async function apiRequest<T>(
  fn: () => Promise<{ data: { success: boolean; message: string; data: T } }>,
): Promise<T> {
  try {
    const response = await fn();
    if (!response.data.success) {
      throw new ApiError(response.data.message);
    }
    return response.data.data;
  } catch (error) {
    throw parseApiError(error);
  }
}
