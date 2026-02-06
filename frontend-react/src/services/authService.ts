import { apiClient } from "../lib/apiClient";
import { useAuthStore, type UserProfile } from "../store/AuthStore";
import type { NavigateFunction } from "react-router-dom";
import type { LoginRequest, RegisterRequest, AuthResponse, UserRole } from "../types";

export const authService = {
    async login(
        formData: LoginRequest,
        onError: (message: string) => void,
        navigate: NavigateFunction
    ) {
        const { login } = useAuthStore.getState();
        try {
            const response = await apiClient.post<AuthResponse>("auth/login", formData);

            if (response.data.success && response.data.data) {
                const { tokenPair, personResponse, role } = response.data.data;

                const userProfile: UserProfile = {
                    ...personResponse,
                    role: role,
                };

                login(tokenPair.accessToken, tokenPair.refreshToken, userProfile);

                // Redirect based on role
                this.redirectByRole(role, navigate);
            }
        } catch (err: any) {
            onError(
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please try again."
            );
        }
    },

    async register(
        formData: RegisterRequest,
        onError: (message: string) => void,
        navigate: NavigateFunction
    ) {
        const { login } = useAuthStore.getState();
        try {
            const response = await apiClient.post<AuthResponse>("auth/register", formData);

            if (response.data.success && response.data.data) {
                const { tokenPair, personResponse, role } = response.data.data;

                const userProfile: UserProfile = {
                    ...personResponse,
                    role: role,
                };

                login(tokenPair.accessToken, tokenPair.refreshToken, userProfile);

                // New registrations are typically senders
                navigate("/dashboard/sender");
            }
        } catch (err: any) {
            onError(
                err.response?.data?.message ||
                err.message ||
                "Registration failed. Please try again."
            );
        }
    },

    logout() {
        const { logout } = useAuthStore.getState();
        logout();
        window.location.href = "/login";
    },

    redirectByRole(role: UserRole | string, navigate: NavigateFunction) {
        const roleStr = typeof role === "string" ? role : String(role);

        if (roleStr === "ROLE_MANAGER" || roleStr === "ROLE_ADMIN") {
            navigate("/dashboard/manager");
        } else if (roleStr === "ROLE_SENDER") {
            navigate("/dashboard/sender");
        } else if (roleStr === "ROLE_COURIER") {
            navigate("/dashboard/courier");
        } else {
            navigate("/dashboard/manager");
        }
    },
};
