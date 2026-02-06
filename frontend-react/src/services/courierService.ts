import { apiClient } from "../lib/apiClient";
import type {
    ApiResponse,
    PaginatedResponse,
    CourierResponse,
    CreateCourierRequest,
    UpdateCourierRequest,
} from "../types";

export const courierService = {
    async getAllCouriers(page: number = 0, size: number = 100) {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("size", size.toString());

        const response = await apiClient.get<ApiResponse<PaginatedResponse<CourierResponse>>>(
            `couriers?${params.toString()}`
        );
        return response.data;
    },

    async getCourierById(id: number) {
        const response = await apiClient.get<ApiResponse<CourierResponse>>(
            `couriers/${id}`
        );
        return response.data;
    },

    async createCourier(request: CreateCourierRequest) {
        const response = await apiClient.post<ApiResponse<CourierResponse>>(
            "couriers",
            request
        );
        return response.data;
    },

    async updateCourier(id: number, request: UpdateCourierRequest) {
        const response = await apiClient.put<ApiResponse<CourierResponse>>(
            `couriers/${id}`,
            request
        );
        return response.data;
    },

    async deleteCourier(id: number) {
        const response = await apiClient.delete<ApiResponse<void>>(
            `couriers/${id}`
        );
        return response.data;
    },

    async getCouriersByZone(zoneId: number, page: number = 0, size: number = 100) {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("size", size.toString());

        const response = await apiClient.get<ApiResponse<PaginatedResponse<CourierResponse>>>(
            `couriers/zone/${zoneId}?${params.toString()}`
        );
        return response.data;
    },
};
