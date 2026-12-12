"use client";

import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Role } from "@/lib/types";

interface AuthState {
  /** false in demo mode (no Supabase env vars) */
  configured: boolean;
  /** true until the initial session check finishes */
  loading: boolean;
  user: User | null;
  role: Role | null;
  isAdmin: boolean;
  /** slugs of the logged-in user's bookmarked tools */
  bookmarks: Set<string>;
  toggleBookmark: (slug: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  configured: isSupabaseConfigured,
  loading: isSupabaseConfigured,
  user: null,
  role: null,
  isAdmin: false,
  bookmarks: new Set(),
  toggleBookmark: async () => false,
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

/**
 * Client-side session state for the header, bookmark buttons, and account
 * pages. Public pages stay statically generated — this only reads the
 * session in the browser after mount.
 */
export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const userIdRef = useRef<string | null>(null);

  const loadProfileAndBookmarks = useCallback(async (current: User | null) => {
    const supabase = createClient();
    if (!supabase || !current) {
      setRole(null);
      setBookmarks(new Set());
      return;
    }
    const [{ data: profile }, { data: rows }] = await Promise.all([
      supabase.from("profiles").select("role").eq("id", current.id).maybeSingle(),
      supabase.from("bookmarks").select("tool_slug").eq("user_id", current.id),
    ]);
    // Ignore stale responses if the user changed while fetching.
    if (userIdRef.current !== current.id) return;
    setRole((profile?.role as Role | undefined) ?? "user");
    setBookmarks(new Set((rows ?? []).map((r) => r.tool_slug as string)));
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const current = data.session?.user ?? null;
      userIdRef.current = current?.id ?? null;
      setUser(current);
      await loadProfileAndBookmarks(current);
      if (mounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user ?? null;
      if (current?.id === userIdRef.current) return;
      userIdRef.current = current?.id ?? null;
      setUser(current);
      void loadProfileAndBookmarks(current);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfileAndBookmarks]);

  const toggleBookmark = useCallback(
    async (slug: string): Promise<boolean> => {
      const supabase = createClient();
      if (!supabase || !user) return false;
      const isBookmarked = bookmarks.has(slug);

      // Optimistic update, rolled back on error.
      setBookmarks((prev) => {
        const next = new Set(prev);
        if (isBookmarked) next.delete(slug);
        else next.add(slug);
        return next;
      });

      const { error } = isBookmarked
        ? await supabase
            .from("bookmarks")
            .delete()
            .eq("user_id", user.id)
            .eq("tool_slug", slug)
        : await supabase
            .from("bookmarks")
            .insert({ user_id: user.id, tool_slug: slug });

      if (error) {
        setBookmarks((prev) => {
          const next = new Set(prev);
          if (isBookmarked) next.add(slug);
          else next.delete(slug);
          return next;
        });
        return false;
      }
      return true;
    },
    [bookmarks, user],
  );

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    userIdRef.current = null;
    setUser(null);
    setRole(null);
    setBookmarks(new Set());
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      user,
      role,
      isAdmin: role === "admin",
      bookmarks,
      toggleBookmark,
      signOut,
    }),
    [loading, user, role, bookmarks, toggleBookmark, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
