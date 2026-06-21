"use client";

import { useAuthStore } from "@/store/useAuthStore";

/**
 * Thin wrapper around the Zustand auth store for backward compatibility
 * with components that use the `useUser()` hook pattern.
 */
export function useUser() {
  const { user, isAuthenticated, login: storeLogin, logout: storeLogout } = useAuthStore();

  return {
    user: isAuthenticated && user
      ? {
          id: user.id,
          name: user.name,
          aadhaarId: user.aadhaarLast4,
          avatarUrl: "",
          avatarInitials: user.avatarInitials,
        }
      : null,
    isLoading: false,
    login: storeLogin,
    logout: storeLogout,
  };
}
