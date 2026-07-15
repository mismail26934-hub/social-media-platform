"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { store } from "@/store";
import { setAuthToken } from "@/lib/api/client";
import { setCredentials, setHydrated, logout } from "@/store/authSlice";
import type { User } from "@/lib/types";

const SESSION_KEY = "sociality_session";

type Session = {
  token: string;
  user: User;
};

export function persistSession(token: string, user: User) {
  const session: Session = { token, user };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  setAuthToken(token);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("sociality_saved_ids");
  setAuthToken(null);
}

function readSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

function SessionHydrator() {
  useEffect(() => {
    const session = readSession();
    if (session?.token) {
      setAuthToken(session.token);
      store.dispatch(setCredentials(session));
      // Seed saved-post icons — API list responses omit savedByMe
      void import("@/lib/api/posts")
        .then(({ getSavedPosts }) => getSavedPosts())
        .catch(() => {
          // ignore — save icons still work via optimistic state after click
        });
    } else {
      store.dispatch(logout());
    }
    store.dispatch(setHydrated(true));
  }, []);

  return null;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <SessionHydrator />
        {children}
      </QueryClientProvider>
    </Provider>
  );
}
