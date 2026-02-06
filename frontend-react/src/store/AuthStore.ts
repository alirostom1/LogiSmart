import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { UserRole } from "../types";
import type { PersonResponse } from "../types";

export interface UserProfile extends PersonResponse {
    role: UserRole;
}

export interface AuthState {
    user: UserProfile | null;
    isAuthenticated: boolean;
    accessToken: string | null;
    refreshToken: string | null;
    login: (accessToken: string, refreshToken: string, user: UserProfile) => void;
    logout: () => void;
    setTokens: (accessToken: string, refreshToken: string) => void;
    // Role helpers
    isManager: () => boolean;
    isSender: () => boolean;
    isCourier: () => boolean;
    isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            user: null,

            login: (accessToken: string, refreshToken: string, user: UserProfile) =>
                set({ accessToken, refreshToken, isAuthenticated: true, user }),

            logout: () =>
                set({
                    accessToken: null,
                    refreshToken: null,
                    isAuthenticated: false,
                    user: null,
                }),

            setTokens: (accessToken: string, refreshToken: string) =>
                set({ accessToken, refreshToken, isAuthenticated: true }),

            // Role helpers
            isManager: () => {
                const { user } = get();
                return user?.role === UserRole.ROLE_MANAGER || user?.role === UserRole.ROLE_ADMIN;
            },

            isSender: () => {
                const { user } = get();
                return user?.role === UserRole.ROLE_SENDER;
            },

            isCourier: () => {
                const { user } = get();
                return user?.role === UserRole.ROLE_COURIER;
            },

            isAdmin: () => {
                const { user } = get();
                return user?.role === UserRole.ROLE_ADMIN;
            },
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() => localStorage),
        }
    )
);