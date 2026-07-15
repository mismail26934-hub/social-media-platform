import type { AuthPayload } from "@/lib/types";
import { api, apiRequest } from "./client";
import { mapUser } from "./mappers";

export async function login(payload: { email: string; password: string }) {
  const data = await apiRequest<{ token: string; user: Record<string, unknown> }>(
    () => api.post("/api/auth/login", payload),
  );
  return {
    token: data.token,
    user: mapUser(data.user as Parameters<typeof mapUser>[0]),
  } satisfies AuthPayload;
}

export async function register(payload: {
  name: string;
  username: string;
  email: string;
  password: string;
}) {
  const data = await apiRequest<{ token: string; user: Record<string, unknown> }>(
    () => api.post("/api/auth/register", payload),
  );
  return {
    token: data.token,
    user: mapUser(data.user as Parameters<typeof mapUser>[0]),
  } satisfies AuthPayload;
}
