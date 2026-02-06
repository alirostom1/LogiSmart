import { apiClient } from "../lib/apiClient";
import type {
    ApiResponse,
    PaginatedResponse,
    Delivery,
    DeliveryDetails,
    DeliveryTracking,
    CreateDeliveryRequest,
    SearchDeliveryRequest,
    UpdateDeliveryStatusRequest,
    AssignDeliveryRequest,
} from "../types";

export const deliveryService = {
    async createDelivery(request: CreateDeliveryRequest) {
        const response = await apiClient.post<ApiResponse<DeliveryDetails>>(
            "deliveries",
            request
        );
        return response.data;
    },

    async getDeliveryById(id: number) {
        const response = await apiClient.get<ApiResponse<DeliveryDetails>>(
            `deliveries/${id}`
        );
        return response.data;
    },

    async getDeliveryByTrackingNumber(trackingNumber: string) {
        const response = await apiClient.get<ApiResponse<DeliveryTracking>>(
            `deliveries/tracking/${trackingNumber}`
        );
        return response.data;
    },

    async searchDeliveries(request: SearchDeliveryRequest) {
        const params = new URLSearchParams();

        if (request.page !== undefined) params.set("page", request.page.toString());
        if (request.size !== undefined) params.set("size", request.size.toString());
        if (request.sortBy) {
            params.set("sort", `${request.sortBy},${request.sortOrder || "DESC"}`);
        }

        // Build request body for search criteria
        const requestBody: Record<string, any> = {};
        if (request.searchTerm) requestBody.searchTerm = request.searchTerm;
        if (request.status) requestBody.status = String(request.status);
        if (request.priority) requestBody.priority = String(request.priority);
        if (request.pickupZoneId) requestBody.pickupZoneId = request.pickupZoneId;
        if (request.deliveryZoneId) requestBody.deliveryZoneId = request.deliveryZoneId;
        if (request.city) requestBody.city = request.city;
        if (request.courierId) requestBody.courierId = request.courierId;
        if (request.senderId) requestBody.senderId = request.senderId;
        if (request.phone) requestBody.phone = request.phone;

        const response = await apiClient.post<ApiResponse<PaginatedResponse<Delivery>>>(
            `deliveries/search?${params.toString()}`,
            requestBody
        );
        return response.data;
    },

    async updateDeliveryStatus(id: number, request: UpdateDeliveryStatusRequest) {
        const response = await apiClient.patch<ApiResponse<DeliveryDetails>>(
            `deliveries/${id}/status`,
            request
        );
        return response.data;
    },

    async deleteDelivery(id: number) {
        const response = await apiClient.delete<ApiResponse<void>>(
            `deliveries/${id}`
        );
        return response.data;
    },

    async assignCollectingCourier(id: number, request: AssignDeliveryRequest) {
        const response = await apiClient.patch<ApiResponse<DeliveryDetails>>(
            `deliveries/${id}/assign-collecting-courier`,
            request
        );
        return response.data;
    },

    async assignShippingCourier(id: number, request: AssignDeliveryRequest) {
        const response = await apiClient.patch<ApiResponse<DeliveryDetails>>(
            `deliveries/${id}/assign-shipping-courier`,
            request
        );
        return response.data;
    },

    async getMyDeliveries(page: number = 0, size: number = 100) {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("size", size.toString());

        const response = await apiClient.get<ApiResponse<PaginatedResponse<Delivery>>>(
            `deliveries/my-deliveries?${params.toString()}`
        );
        return response.data;
    },

    async getDeliveriesBySender(senderId: number, page: number = 0, size: number = 100) {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("size", size.toString());

        const response = await apiClient.get<ApiResponse<PaginatedResponse<Delivery>>>(
            `deliveries/sender/${senderId}?${params.toString()}`
        );
        return response.data;
    },
};
