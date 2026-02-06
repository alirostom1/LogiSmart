import { apiClient } from "@lib/apiClient";
import { useAuthStore, type UserProfile } from "../../../store/AuthStore";
import type { NavigateFunction } from "react-router-dom";
import { UserRole } from "../../../types";

type FormData = {
    email: string;
    password: string;
};

export const login = async (
    formdata: FormData,
    onError: (message: string) => void,
    navigate: NavigateFunction
) => {
    const { login } = useAuthStore.getState();
    try {
        const response = await apiClient.post("auth/login", formdata);
        const userProfile: UserProfile =
            response.data.data.personResponse as UserProfile;
        // Map the role from API (ROLE_MANAGER, ROLE_SENDER, etc.) directly
        userProfile.role = response.data.data.role as typeof UserRole[keyof typeof UserRole];
        const accessToken: string = response.data.data.tokenPair.accessToken;
        const refreshToken: string = response.data.data.tokenPair.refreshToken;
        login(accessToken, refreshToken, userProfile);

        switch (userProfile.role) {
            case UserRole.ROLE_MANAGER:
            case UserRole.ROLE_ADMIN:
                navigate("/dashboard/manager");
                break;
            case UserRole.ROLE_SENDER:
                navigate("/dashboard/sender");
                break;
            case UserRole.ROLE_COURIER:
                navigate("/dashboard/courier");
                break;
            default:
                navigate("/");
        }
    } catch (err: unknown) {
        const error = err as { response?: { data?: { message?: string } }; message?: string };
        onError(
            error.response?.data?.message ||
            error.message ||
            "Login failed, Please try Again"
        );
    }
};

export const register = async (
    formdata: unknown,
    onError: (message: string) => void,
    navigate: NavigateFunction
) => {
    try {
        const response = await apiClient.post("auth/register", formdata);
        const userProfile: UserProfile =
            response.data.data.personResponse as UserProfile;
        // Map the role from API (ROLE_MANAGER, ROLE_SENDER, etc.) directly
        userProfile.role = response.data.data.role as typeof UserRole[keyof typeof UserRole];
        const accessToken: string = response.data.data.tokenPair.accessToken;
        const refreshToken: string = response.data.data.tokenPair.refreshToken;
        const { login } = useAuthStore.getState();
        login(accessToken, refreshToken, userProfile);
        navigate("/dashboard/sender");
    } catch (err: unknown) {
        const error = err as { response?: { data?: { message?: string } }; message?: string };
        onError(
            error.response?.data?.message ||
            error.message ||
            "Registration failed, Please try Again"
        );
    }
};