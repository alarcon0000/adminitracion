import { useCallback } from "react";
import { trpc } from "@/providers/trpc";

export interface AuthUser {
  id: number;
  name: string;
  lastName: string;
  username: string;
  email: string;
  phone: string | null;
  role: "admin" | "resident";
  status: "active" | "inactive";
}

export function useAuth() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.localAuth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      localStorage.removeItem("local_auth_token");
      utils.localAuth.me.invalidate();
      window.location.reload();
    },
  });

  const user: AuthUser | null = data?.user ?? null;
  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";
  const isResident = user?.role === "resident";

  const logout = useCallback(() => {
    localStorage.removeItem("local_auth_token");
    logoutMutation.mutate();
    window.location.href = "/login";
  }, [logoutMutation]);

  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    isResident,
    logout,
  };
}
