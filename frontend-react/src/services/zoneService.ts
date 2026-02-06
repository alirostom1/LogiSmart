import { apiClient } from "../lib/apiClient";
import type {
    ApiResponse,
    PaginatedResponse,
    ZoneResponse,
    CreateZoneRequest,
    UpdateZoneRequest,
    PostalCodesRequest,
} from "../types";

export const zoneService = {
    async getAllZones(page: number = 0, size: number = 100) {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("size", size.toString());

        const response = await apiClient.get<ApiResponse<PaginatedResponse<ZoneResponse>>>(
            `zones?${params.toString()}`
        );
        return response.data;
    },

    async getZoneById(id: number) {
        const response = await apiClient.get<ApiResponse<ZoneResponse>>(
            `zones/${id}`
        );
        return response.data;
    },

    async createZone(request: CreateZoneRequest) {
        const response = await apiClient.post<ApiResponse<ZoneResponse>>(
            "zones/with-postal-codes",
            request
        );
        return response.data;
    },

    async updateZone(id: number, request: UpdateZoneRequest) {
        const response = await apiClient.put<ApiResponse<ZoneResponse>>(
            `zones/${id}`,
            request
        );
        return response.data;
    },

    async deleteZone(id: number) {
        const response = await apiClient.delete<ApiResponse<void>>(
            `zones/${id}`
        );
        return response.data;
    },

    async addPostalCodesToZone(zoneId: number, request: PostalCodesRequest) {
        const response = await apiClient.post<ApiResponse<void>>(
            `zones/${zoneId}/postal-codes`,
            request
        );
        return response.data;
    },

    async removePostalCodesFromZone(zoneId: number, request: PostalCodesRequest) {
        const response = await apiClient.delete<ApiResponse<void>>(
            `zones/${zoneId}/postal-codes`,
            { data: request }
        );
        return response.data;
    },
};
