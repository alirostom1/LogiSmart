import axios from "axios";
import { useAuthStore } from "../store/AuthStore";

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

apiClient.interceptors.request.use(
    (config) => {
        const { accessToken } = useAuthStore.getState();
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const { refreshToken, setTokens, logout } = useAuthStore.getState();

            if (refreshToken) {
                try {
                    const response = await axios.post(
                        `${import.meta.env.VITE_API_URL}/auth/refresh`,
                        { refreshToken },
                        { headers: { "Content-Type": "application/json" } }
                    );

                    if (response.data.success && response.data.data) {
                        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
                            response.data.data.tokenPair;

                        setTokens(newAccessToken, newRefreshToken);

                        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                        return apiClient(originalRequest);
                    }
                } catch (refreshError) {
                    logout();
                    window.location.href = "/login";
                    return Promise.reject(refreshError);
                }
            } else {
                logout();
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);