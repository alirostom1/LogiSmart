import { apiClient } from "../lib/apiClient";
import type {
    ApiResponse,
    PaginatedResponse,
    SenderResponse,
    UpdatePersonRequest,
} from "../types";

export const clientService = {
    async getAllClients(page: number = 0, size: number = 10) {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("size", size.toString());

        const response = await apiClient.get<ApiResponse<PaginatedResponse<SenderResponse>>>(
            `persons/senders?${params.toString()}`
        );
        return response.data;
    },

    async getClientById(id: string | number) {
        const response = await apiClient.get<ApiResponse<SenderResponse>>(
            `persons/sender/${id}`
        );
        return response.data;
    },

    async updateClient(id: string | number, request: UpdatePersonRequest) {
        const response = await apiClient.put<ApiResponse<SenderResponse>>(
            `persons/sender/${id}`,
            request
        );
        return response.data;
    },

    async deleteClient(id: string | number) {
        const response = await apiClient.delete<ApiResponse<void>>(
            `persons/sender/${id}`
        );
        return response.data;
    },
};
